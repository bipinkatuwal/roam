import { BottomSheet, RNHostView } from "@expo/ui";
import { SymbolView } from "expo-symbols";
import { View } from "react-native";

import { PressableScale } from "@/components/pressable-scale";
import { ThemedText } from "@/components/themed-text";
import type { StaySortOrder } from "@/data/sanity-stays";
import { colors, radius, spacing } from "@/theme";

export const SEARCH_SORT_OPTIONS: { label: string; value: StaySortOrder }[] = [
  { label: "Best match", value: "bestMatch" },
  { label: "Price: low to high", value: "priceAsc" },
  { label: "Highest rated", value: "ratingDesc" },
];

export function SearchSortSheet({
  isPresented,
  selectedValue,
  onDismiss,
  onSelect,
}: {
  isPresented: boolean;
  selectedValue: StaySortOrder;
  onDismiss: () => void;
  onSelect: (value: StaySortOrder) => void;
}) {
  return (
    <BottomSheet
      isPresented={isPresented}
      onDismiss={onDismiss}
      snapPoints={["half"]}
      containerColor={colors.surfaceWhite}
    >
      <RNHostView matchContents={{ vertical: true }}>
        <View
          style={{
            gap: spacing.sm,
            paddingHorizontal: spacing.xxl,
            paddingVertical: spacing.lg,
          }}
        >
          <ThemedText variant="title" style={{ paddingBottom: spacing.sm }}>
            Sort by
          </ThemedText>
          {SEARCH_SORT_OPTIONS.map((option) => {
            const selected = option.value === selectedValue;
            return (
              <PressableScale
                key={option.value}
                accessibilityLabel={option.label}
                selected={selected}
                onPress={() => onSelect(option.value)}
                style={{
                  minHeight: 52,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingHorizontal: spacing.lg,
                  borderRadius: radius.md,
                  backgroundColor: selected
                    ? colors.searchNeutral
                    : colors.surfaceWhite,
                }}
              >
                <ThemedText
                  variant="body"
                  style={{
                    fontFamily: selected
                      ? "Outfit_600SemiBold"
                      : "Outfit_400Regular",
                  }}
                >
                  {option.label}
                </ThemedText>
                {selected ? (
                  <SymbolView
                    name={{
                      ios: "checkmark",
                      android: "check",
                      web: "check",
                    }}
                    tintColor={colors.textPrimary}
                    size={20}
                  />
                ) : null}
              </PressableScale>
            );
          })}
        </View>
      </RNHostView>
    </BottomSheet>
  );
}
