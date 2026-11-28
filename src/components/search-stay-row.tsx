import { useState } from "react";
import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";

import { PressableScale } from "@/components/pressable-scale";
import {
  stayAmenityBadges,
  stayPetPolicyBadges,
  type StayBadge,
} from "@/components/stay-badge-data";
import { ThemedText } from "@/components/themed-text";
import type { Stay } from "@/data/sanity-stays";
import { colors, motion, radius, spacing } from "@/theme";

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(price);
}

export function SearchStayRow({
  stay,
  isFavorite,
  onToggleFavorite,
  onPress,
}: {
  stay: Stay;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onPress: () => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const amenityBadge = stay.amenities
    .map((amenity) => stayAmenityBadges[amenity])
    .find((badge) => badge !== undefined);
  const badges = [
    amenityBadge,
    stay.petPolicy ? stayPetPolicyBadges[stay.petPolicy] : undefined,
  ].filter(
    (badge): badge is StayBadge =>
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
      <PressableScale
        accessibilityLabel={`View details for ${stay.title}`}
        onPress={onPress}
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
      </PressableScale>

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
          <PressableScale
            accessibilityLabel={`View details for ${stay.title}`}
            onPress={onPress}
            style={{ flex: 1 }}
          >
            <ThemedText
              variant="body"
              numberOfLines={2}
              style={{
                fontFamily: "Outfit_600SemiBold",
                fontSize: 17,
                lineHeight: 19,
              }}
            >
              {stay.title}
            </ThemedText>
          </PressableScale>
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

        <PressableScale
          accessibilityLabel={`View details for ${stay.title}`}
          onPress={onPress}
          style={{
            flex: 1,
            justifyContent: "center",
          }}
        >
          <View style={{ gap: spacing.xs }}>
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
        </PressableScale>
      </View>
    </View>
  );
}
