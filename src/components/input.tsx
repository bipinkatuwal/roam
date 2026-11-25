import { TextInput, type TextInputProps } from "react-native";
import { colors, fontFamilies, radius, spacing } from "@/theme";

export function Input({
  style,
  ...props
}: TextInputProps & { focused?: boolean }) {
  const { focused, ...inputProps } = props as TextInputProps & {
    focused?: boolean;
  };

  return (
    <TextInput
      {...inputProps}
      placeholderTextColor={colors.textTertiary}
      style={[
        {
          minHeight: 56,
          borderRadius: radius.lg,
          borderCurve: "continuous",
          borderWidth: 1,
          borderColor: focused ? colors.lavender : colors.borderGray,
          backgroundColor: colors.surfaceWhite,
          paddingHorizontal: spacing.lg,
          fontFamily: fontFamilies.regular,
          fontSize: 17,
          color: colors.textPrimary,
        },
        style,
      ]}
    />
  );
}
