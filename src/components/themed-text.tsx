import { Text, type TextProps, type TextStyle } from "react-native";
import { colors, type as typography } from "@/theme";

type ThemedTextProps = TextProps & {
  variant?: keyof typeof typography;
  tone?: "primary" | "secondary" | "tertiary" | "inverse";
  style?: TextStyle;
};

const tones = {
  primary: colors.textPrimary,
  secondary: colors.textSecondary,
  tertiary: colors.textTertiary,
  inverse: colors.onTint,
} as const;

export function ThemedText({
  variant = "body",
  tone = "primary",
  style,
  ...props
}: ThemedTextProps) {
  return (
    <Text
      {...props}
      style={[typography[variant], { color: tones[tone] }, style]}
    />
  );
}
