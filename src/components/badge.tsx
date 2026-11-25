import { View, type StyleProp, type ViewStyle } from "react-native";
import { colors, radius, spacing } from "@/theme";
import { ThemedText } from "./themed-text";

export function Badge({
  label,
  tone = "lavender",
  style,
}: {
  label: string;
  tone?: "lavender" | "yellow" | "neutral";
  style?: StyleProp<ViewStyle>;
}) {
  const background = {
    lavender: colors.lavender,
    yellow: colors.primaryYellow,
    neutral: colors.surfaceGray,
  } as const;

  return (
    <View
      style={[
        {
          alignSelf: "flex-start",
          borderRadius: radius.full,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.xs,
          backgroundColor: background[tone],
        },
        style,
      ]}
    >
      <ThemedText variant="caption">{label}</ThemedText>
    </View>
  );
}
