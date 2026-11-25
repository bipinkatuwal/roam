import { Switch } from "react-native";
import { colors } from "@/theme";

export function Toggle({
  value,
  onValueChange,
  disabled,
}: {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <Switch
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled: !!disabled }}
      value={value}
      disabled={disabled}
      onValueChange={onValueChange}
      trackColor={{ false: colors.borderGray, true: colors.primaryYellow }}
      thumbColor={colors.surfaceWhite}
    />
  );
}
