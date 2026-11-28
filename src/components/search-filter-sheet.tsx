import { useMemo } from "react";
import { BottomSheet, Host, RNHostView, Slider, Switch } from "@expo/ui";
import { Pressable, ScrollView, View } from "react-native";

import { PressableScale } from "@/components/pressable-scale";
import { ThemedText } from "@/components/themed-text";
import type {
  SanityStayType,
  StayAmenity,
  StayFilters,
} from "@/data/sanity-stays";
import { colors, radius, spacing } from "@/theme";

const MAX_NIGHTLY_PRICE = 1000;

const stayTypes: {
  label: string;
  value?: SanityStayType;
}[] = [
  { label: "Any" },
  { label: "Cabins", value: "cabin" },
  { label: "Beach", value: "beach" },
  { label: "City", value: "city" },
  { label: "Villas", value: "villa" },
];

const amenities: { label: string; value: StayAmenity }[] = [
  { label: "Hot tub", value: "hotTub" },
  { label: "Fire pit", value: "firePit" },
  { label: "Fireplace", value: "fireplace" },
  { label: "Beach access", value: "beachAccess" },
  { label: "Ocean view", value: "oceanView" },
  { label: "Mountain view", value: "mountainView" },
  { label: "Pool", value: "pool" },
  { label: "Sauna", value: "sauna" },
  { label: "Coffee maker", value: "coffeeMaker" },
  { label: "Free parking", value: "freeParking" },
  { label: "Air conditioning", value: "airConditioning" },
  { label: "Washer & dryer", value: "washerDryer" },
  { label: "Wi-Fi", value: "wifi" },
  { label: "Workspace", value: "workspace" },
  { label: "Kitchen", value: "kitchen" },
  { label: "Outdoor shower", value: "outdoorShower" },
];

export function SearchFilterSheet({
  isPresented,
  draft,
  onDismiss,
  onDraftChange,
  onApply,
  onClear,
}: {
  isPresented: boolean;
  draft: StayFilters;
  onDismiss: () => void;
  onDraftChange: (filters: StayFilters) => void;
  onApply: () => void;
  onClear: () => void;
}) {
  const stayType = useMemo(
    () =>
      stayTypes.find((option) => option.value === draft.stayType)?.label ??
      "Any",
    [draft.stayType],
  );

  const setStayType = (value?: SanityStayType) => {
    onDraftChange({ ...draft, stayType: value });
  };

  const toggleAmenity = (value: StayAmenity) => {
    const nextAmenities = draft.amenities.includes(value)
      ? draft.amenities.filter((amenity) => amenity !== value)
      : [...draft.amenities, value];
    onDraftChange({ ...draft, amenities: nextAmenities });
  };

  return (
    <BottomSheet
      isPresented={isPresented}
      onDismiss={onDismiss}
      snapPoints={["full"]}
      contentPadding={0}
      containerColor={colors.surfaceWhite}
      shouldDismissOnBackPress
      shouldDismissOnClickOutside
    >
      <RNHostView>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            gap: spacing.xl,
            paddingHorizontal: spacing.xxl,
            paddingTop: spacing.lg,
            paddingBottom: spacing.xxxl,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <ThemedText variant="title">Filters</ThemedText>
            <PressableScale
              accessibilityLabel="Close filters"
              onPress={onDismiss}
              style={{
                width: 40,
                height: 40,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: radius.full,
                backgroundColor: colors.searchNeutral,
              }}
            >
              <ThemedText variant="body">×</ThemedText>
            </PressableScale>
          </View>

          <View style={{ gap: spacing.md }}>
            <ThemedText variant="body" style={{ fontFamily: "Outfit_600SemiBold" }}>
              Stay type
            </ThemedText>
            <View
              accessibilityLabel={`Selected stay type: ${stayType}`}
              style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}
            >
              {stayTypes.map((option) => {
                const selected = draft.stayType === option.value;
                return (
                  <FilterPill
                    key={option.label}
                    label={option.label}
                    selected={selected}
                    onPress={() => setStayType(option.value)}
                  />
                );
              })}
            </View>
          </View>

          <View style={{ gap: spacing.md }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <ThemedText
                variant="body"
                style={{ fontFamily: "Outfit_600SemiBold" }}
              >
                Maximum nightly price
              </ThemedText>
              <ThemedText variant="body">
                {draft.maxRate === undefined
                  ? "Any price"
                  : `$${draft.maxRate}`}
              </ThemedText>
            </View>
            <Host
              matchContents={{ vertical: true }}
              seedColor={colors.searchActive}
              style={{ minHeight: 36, justifyContent: "center" }}
            >
              <Slider
                value={draft.maxRate ?? MAX_NIGHTLY_PRICE}
                min={50}
                max={MAX_NIGHTLY_PRICE}
                step={25}
                testID="maximum-nightly-price"
                onValueChange={(value) =>
                  onDraftChange({
                    ...draft,
                    maxRate: Math.round(value / 25) * 25,
                  })
                }
              />
            </Host>
            <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
              <FilterPill
                label="Any price"
                selected={draft.maxRate === undefined}
                onPress={() =>
                  onDraftChange({ ...draft, maxRate: undefined })
                }
              />
            </View>
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: spacing.md,
              paddingVertical: spacing.xs,
            }}
          >
            <View style={{ flex: 1, gap: spacing.xs }}>
              <ThemedText
                variant="body"
                style={{ fontFamily: "Outfit_600SemiBold" }}
              >
                Pets allowed
              </ThemedText>
              <ThemedText variant="caption" tone="secondary">
                Only show stays that welcome pets
              </ThemedText>
            </View>
            <Host
              matchContents={{ vertical: true, horizontal: true }}
              seedColor={colors.searchActive}
            >
              <Switch
                value={draft.petPolicy === "allowed"}
                testID="pets-allowed-filter"
                onValueChange={(value) =>
                  onDraftChange({
                    ...draft,
                    petPolicy: value ? "allowed" : undefined,
                  })
                }
              />
            </Host>
          </View>
          <View style={{ flexDirection: "row", gap: spacing.sm }}>
            <FilterPill
              label="Any pet policy"
              selected={draft.petPolicy === undefined}
              onPress={() =>
                onDraftChange({ ...draft, petPolicy: undefined })
              }
            />
            <FilterPill
              label="No pets"
              selected={draft.petPolicy === "notAllowed"}
              onPress={() =>
                onDraftChange({ ...draft, petPolicy: "notAllowed" })
              }
            />
          </View>

          <View style={{ gap: spacing.md }}>
            <ThemedText variant="body" style={{ fontFamily: "Outfit_600SemiBold" }}>
              Amenities
            </ThemedText>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
              {amenities.map((amenity) => (
                <FilterPill
                  key={amenity.value}
                  label={amenity.label}
                  selected={draft.amenities.includes(amenity.value)}
                  onPress={() => toggleAmenity(amenity.value)}
                />
              ))}
            </View>
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.md,
              paddingTop: spacing.sm,
            }}
          >
            <PressableScale
              accessibilityLabel="Clear all filters"
              onPress={onClear}
              style={{
                minHeight: 52,
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: radius.full,
                backgroundColor: colors.searchNeutral,
              }}
            >
              <ThemedText variant="button">Clear all</ThemedText>
            </PressableScale>
            <PressableScale
              accessibilityLabel="Apply filters"
              onPress={onApply}
              style={{
                minHeight: 52,
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: radius.full,
                backgroundColor: colors.primaryYellow,
              }}
            >
              <ThemedText variant="button">Show stays</ThemedText>
            </PressableScale>
          </View>
        </ScrollView>
      </RNHostView>
    </BottomSheet>
  );
}

function FilterPill({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 40,
        justifyContent: "center",
        paddingHorizontal: spacing.md,
        borderRadius: radius.full,
        backgroundColor: selected ? colors.searchActive : colors.searchNeutral,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <ThemedText variant="caption">{label}</ThemedText>
    </Pressable>
  );
}
