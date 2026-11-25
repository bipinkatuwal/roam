import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { colors, radius, spacing } from "@/theme";
import { ThemedText } from "./themed-text";

type ButtonVariant = "primary" | "secondary" | "google";
type ButtonSize = "sm" | "md";

const variants = {
  primary: { backgroundColor: colors.primaryYellow, color: colors.textPrimary },
  secondary: { backgroundColor: colors.surfaceWhite, color: colors.textPrimary },
  google: { backgroundColor: colors.surfaceWhite, color: colors.textPrimary },
} as const;

export function Button({
  title,
  variant = "primary",
  size = "md",
  icon,
  loading,
  disabled,
  style,
  onPress,
}: {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  const palette = variants[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: size === "sm" ? 40 : 56,
          paddingHorizontal: size === "sm" ? spacing.lg : spacing.xxl,
          borderRadius: radius.full,
          borderCurve: "continuous",
          borderWidth: variant === "secondary" || variant === "google" ? 1 : 0,
          borderColor: colors.borderGray,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
          gap: spacing.sm,
          backgroundColor: palette.backgroundColor,
          opacity: disabled ? 0.4 : pressed ? 0.72 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.color} />
      ) : (
        <>
          {icon}
          <ThemedText variant="button" tone="primary">
            {title}
          </ThemedText>
        </>
      )}
    </Pressable>
  );
}
