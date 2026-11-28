import { useState } from "react";
import { View } from "react-native";
import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";

import { PressableScale } from "@/components/pressable-scale";
import { ThemedText } from "@/components/themed-text";
import type { Stay } from "@/data/sanity-stays";
import { colors, motion, radius, shadows, spacing } from "@/theme";

export function StayCard({
  stay,
  onPress,
  showPrice = false,
}: {
  stay: Stay;
  onPress?: () => void;
  showPrice?: boolean;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const card = (
    <View
      style={{
        aspectRatio: 1.32,
        borderRadius: radius.xl,
        borderCurve: "continuous",
        overflow: "hidden",
        backgroundColor: colors.surfaceGray,
        boxShadow: shadows.card,
      }}
    >
      {stay.imageUrl && !imageFailed ? (
        <Image
          source={{ uri: stay.imageUrl }}
          contentFit="cover"
          transition={motion.base}
          accessibilityLabel={stay.imageAlt || `${stay.title}, ${stay.location}`}
          onError={() => setImageFailed(true)}
          style={{ position: "absolute", inset: 0 }}
        />
      ) : (
        <View
          accessibilityLabel={`${stay.title} photo unavailable`}
          style={{
            position: "absolute",
            inset: 0,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.surfaceGray,
          }}
        >
          <ThemedText variant="caption" tone="secondary">
            Photo unavailable
          </ThemedText>
        </View>
      )}

      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(11, 9, 26, 0.12)",
        }}
      />
      {stay.rating !== undefined ? (
        <View
          style={{
            position: "absolute",
            top: spacing.md,
            right: spacing.md,
            minHeight: 40,
            paddingHorizontal: spacing.md,
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xs,
            borderRadius: radius.full,
            backgroundColor: colors.surfaceWhite,
          }}
        >
          <SymbolView
            name={{ ios: "star.fill", android: "star", web: "star" }}
            tintColor={colors.textPrimary}
            size={18}
          />
          <ThemedText
            variant="button"
            style={{ fontVariant: ["tabular-nums"] }}
            selectable
          >
            {stay.rating.toFixed(1)}
          </ThemedText>
        </View>
      ) : null}

      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          paddingHorizontal: spacing.xxl,
          paddingRight: onPress ? spacing.xxxl + spacing.xl : spacing.xxl,
          paddingTop: spacing.xxl,
          paddingBottom: spacing.xxl,
          gap: spacing.xs,
          backgroundColor: colors.imageScrim,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <SymbolView
            name={{ ios: "mappin.and.ellipse", android: "location_on", web: "location_on" }}
            tintColor={colors.onTint}
            size={18}
          />
          <ThemedText variant="body" tone="inverse" selectable>
            {stay.location}
          </ThemedText>
        </View>
        <ThemedText
          variant="title"
          tone="inverse"
          style={{ fontFamily: "Outfit_700Bold", lineHeight: 28 }}
          selectable
        >
          {stay.title}
        </ThemedText>
        {showPrice ? (
          <ThemedText variant="caption" tone="inverse" selectable>
            ${stay.nightlyPrice} / night · {stay.guests} guests
          </ThemedText>
        ) : null}
      </View>

      {onPress ? (
        <View
          style={{
            position: "absolute",
            right: spacing.xl,
            bottom: spacing.xl,
            width: 56,
            height: 56,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: radius.full,
            backgroundColor: colors.surfaceWhite,
          }}
        >
          <SymbolView
            name={{ ios: "chevron.right", android: "chevron_right", web: "chevron_right" }}
            tintColor={colors.textPrimary}
            size={24}
          />
        </View>
      ) : null}
    </View>
  );

  return onPress ? (
    <PressableScale
      accessibilityLabel={`Explore ${stay.title} in ${stay.location}`}
      onPress={onPress}
    >
      {card}
    </PressableScale>
  ) : (
    card
  );
}
