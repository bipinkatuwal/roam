import { View } from "react-native";

import { PressableScale } from "@/components/pressable-scale";
import { ThemedText } from "@/components/themed-text";
import { colors, radius, spacing } from "@/theme";

export function StayDataStatus({
  title,
  message,
  onRetry,
  compact = false,
}: {
  title: string;
  message: string;
  onRetry?: () => void;
  compact?: boolean;
}) {
  return (
    <View
      style={{
        alignItems: "center",
        gap: spacing.sm,
        paddingHorizontal: spacing.lg,
        paddingVertical: compact ? spacing.md : spacing.section,
        borderRadius: radius.xl,
        backgroundColor: colors.surfaceGray,
      }}
    >
      <ThemedText variant="title" style={{ textAlign: "center" }}>
        {title}
      </ThemedText>
      <ThemedText
        variant="body"
        tone="secondary"
        selectable
        style={{ textAlign: "center" }}
      >
        {message}
      </ThemedText>
      {onRetry ? (
        <PressableScale
          accessibilityLabel="Retry loading stays"
          onPress={onRetry}
          style={{
            minHeight: 48,
            justifyContent: "center",
            paddingHorizontal: spacing.xl,
            borderRadius: radius.full,
            backgroundColor: colors.primaryYellow,
          }}
        >
          <ThemedText variant="button">Try again</ThemedText>
        </PressableScale>
      ) : null}
    </View>
  );
}
