import { useState } from "react";
import type { ComponentProps } from "react";
import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import type { Stay, StayAmenity } from "@/data/sanity-stays";
import { colors, motion, radius, spacing } from "@/theme";

type BadgeIcon = NonNullable<ComponentProps<typeof SymbolView>["name"]>;

const amenityBadges: Partial<
  Record<StayAmenity, { label: string; icon: BadgeIcon }>
> = {
  hotTub: {
    label: "Hot tub",
    icon: { ios: "bathtub.fill", android: "hot_tub", web: "hot_tub" },
  },
  firePit: {
    label: "Fire pit",
    icon: {
      ios: "flame.fill",
      android: "local_fire_department",
      web: "local_fire_department",
    },
  },
  fireplace: {
    label: "Fireplace",
    icon: {
      ios: "flame.fill",
      android: "local_fire_department",
      web: "local_fire_department",
    },
  },
  beachAccess: {
    label: "Beach access",
    icon: { ios: "beach.umbrella.fill", android: "beach_access", web: "beach_access" },
  },
  oceanView: {
    label: "Ocean view",
    icon: { ios: "water.waves", android: "landscape", web: "landscape" },
  },
  mountainView: {
    label: "Mountain view",
    icon: { ios: "mountain.2.fill", android: "landscape", web: "landscape" },
  },
  pool: {
    label: "Pool",
    icon: { ios: "figure.pool.swim", android: "pool", web: "pool" },
  },
  sauna: {
    label: "Sauna",
    icon: { ios: "humidity.fill", android: "sauna", web: "sauna" },
  },
  coffeeMaker: {
    label: "Coffee maker",
    icon: { ios: "cup.and.saucer.fill", android: "coffee", web: "coffee" },
  },
  freeParking: {
    label: "Free parking",
    icon: {
      ios: "parkingsign.circle.fill",
      android: "local_parking",
      web: "local_parking",
    },
  },
  airConditioning: {
    label: "Air conditioning",
    icon: { ios: "snowflake", android: "ac_unit", web: "ac_unit" },
  },
  washerDryer: {
    label: "Washer & dryer",
    icon: {
      ios: "washer.fill",
      android: "local_laundry_service",
      web: "local_laundry_service",
    },
  },
  wifi: {
    label: "Wi-Fi",
    icon: { ios: "wifi", android: "wifi", web: "wifi" },
  },
  workspace: {
    label: "Workspace",
    icon: { ios: "desktopcomputer", android: "computer", web: "computer" },
  },
  kitchen: {
    label: "Kitchen",
    icon: { ios: "fork.knife", android: "restaurant", web: "restaurant" },
  },
  outdoorShower: {
    label: "Outdoor shower",
    icon: { ios: "shower.fill", android: "shower", web: "shower" },
  },
};

const petPolicyBadges: Record<
  NonNullable<Stay["petPolicy"]>,
  { label: string; icon: BadgeIcon }
> = {
  allowed: {
    label: "Pet Friendly",
    icon: { ios: "pawprint.fill", android: "pets", web: "pets" },
  },
  notAllowed: {
    label: "No pets",
    icon: { ios: "pawprint", android: "pets", web: "pets" },
  },
  serviceAnimalsOnly: {
    label: "Service animals",
    icon: { ios: "pawprint.fill", android: "pets", web: "pets" },
  },
  askHost: {
    label: "Ask about pets",
    icon: { ios: "pawprint", android: "pets", web: "pets" },
  },
} as const;

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(price);
}

export function SearchStayRow({
  stay,
  isFavorite,
  onToggleFavorite,
}: {
  stay: Stay;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const amenityBadge = stay.amenities
    .map((amenity) => amenityBadges[amenity])
    .find((badge) => badge !== undefined);
  const badges = [
    amenityBadge,
    stay.petPolicy ? petPolicyBadges[stay.petPolicy] : undefined,
  ].filter(
    (badge): badge is { label: string; icon: BadgeIcon } =>
      badge !== undefined,
  );

  return (
    <View
      style={{
        flexDirection: "row",
        gap: spacing.md,
        paddingVertical: spacing.md,
      }}
    >
      <View
        style={{
          width: "38%",
          maxWidth: 136,
          aspectRatio: 0.94,
          overflow: "hidden",
          borderRadius: radius.lg,
          backgroundColor: colors.surfaceGray,
        }}
      >
        {stay.imageUrl && !imageFailed ? (
          <Image
            source={{ uri: stay.imageUrl }}
            contentFit="cover"
            transition={motion.base}
            accessibilityLabel={stay.imageAlt || `${stay.title}, ${stay.location}`}
            onError={() => setImageFailed(true)}
            style={{ width: "100%", height: "100%" }}
          />
        ) : (
          <View
            accessibilityLabel={`${stay.title} photo unavailable`}
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              padding: spacing.sm,
            }}
          >
            <ThemedText
              variant="caption"
              tone="secondary"
              style={{ textAlign: "center" }}
            >
              Photo unavailable
            </ThemedText>
          </View>
        )}
      </View>

      <View
        style={{
          flex: 1,
          justifyContent: "center",
          gap: spacing.xs,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            gap: spacing.xs,
          }}
        >
          <ThemedText
            variant="body"
            numberOfLines={2}
            style={{
              flex: 1,
              fontFamily: "Outfit_600SemiBold",
              fontSize: 17,
              lineHeight: 19,
            }}
          >
            {stay.title}
          </ThemedText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isFavorite
                ? `Remove ${stay.title} from saved stays`
                : `Save ${stay.title}`
            }
            accessibilityState={{ selected: isFavorite }}
            hitSlop={8}
            onPress={onToggleFavorite}
            style={({ pressed }) => ({
              width: 42,
              height: 42,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: radius.full,
              backgroundColor: colors.surfaceWhite,
              opacity: pressed ? 0.65 : 1,
            })}
          >
            <SymbolView
              name={{
                ios: isFavorite ? "heart.fill" : "heart",
                android: isFavorite ? "favorite" : "favorite_border",
                web: isFavorite ? "favorite" : "favorite_border",
              }}
              tintColor={isFavorite ? colors.error : colors.textSecondary}
              size={20}
            />
          </Pressable>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xs,
          }}
        >
          <SymbolView
            name={{
              ios: "mappin.and.ellipse",
              android: "location_on",
              web: "location_on",
            }}
            tintColor={colors.textTertiary}
            size={14}
          />
          <ThemedText variant="caption" tone="secondary" numberOfLines={1}>
            {stay.location}
          </ThemedText>
        </View>

        {stay.rating !== undefined ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.xs,
            }}
          >
            <SymbolView
              name={{ ios: "star.fill", android: "star", web: "star" }}
              tintColor={colors.primaryYellow}
              size={14}
            />
            <ThemedText variant="caption">
              {stay.rating.toFixed(1)}
              {stay.reviewCount !== undefined
                ? ` (${stay.reviewCount})`
                : ""}
            </ThemedText>
          </View>
        ) : null}

        {badges.length > 0 ? (
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: spacing.xs,
            }}
          >
            {badges.slice(0, 2).map((badge) => (
              <View
                key={badge.label}
                style={{
                  minHeight: 28,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.xs,
                  paddingHorizontal: spacing.sm,
                  borderRadius: radius.full,
                  backgroundColor: colors.searchNeutral,
                }}
              >
                <SymbolView
                  name={badge.icon}
                  tintColor={colors.textPrimary}
                  size={14}
                />
                <ThemedText
                  variant="caption"
                  numberOfLines={1}
                  style={{ fontSize: 12, lineHeight: 15 }}
                >
                  {badge.label}
                </ThemedText>
              </View>
            ))}
          </View>
        ) : null}

        <ThemedText
          variant="body"
          style={{
            fontFamily: "Outfit_600SemiBold",
            fontSize: 18,
            lineHeight: 22,
          }}
        >
          ${formatPrice(stay.nightlyPrice)}
          <ThemedText
            variant="caption"
            tone="secondary"
            style={{ fontFamily: "Outfit_400Regular" }}
          >
            {" "}
            / night
          </ThemedText>
        </ThemedText>
      </View>
    </View>
  );
}
