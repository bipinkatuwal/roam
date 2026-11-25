import { Pressable, type StyleProp, type ViewStyle } from "react-native";
import { colors, radius, spacing } from "@/theme";
import { ThemedText } from "./themed-text";

export function FilterChip({
  label,
  selected,
  style,
  onPress,
}: {
  label: string;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: 40,
          paddingHorizontal: spacing.lg,
          borderRadius: radius.full,
          borderCurve: "continuous",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: selected ? colors.primaryYellow : colors.surfaceGray,
          opacity: pressed ? 0.72 : 1,
        },
        style,
      ]}
    >
      <ThemedText variant="body">{label}</ThemedText>
    </Pressable>
  );
}
