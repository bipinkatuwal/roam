import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { SymbolView } from "expo-symbols";
import { Text } from "./text";

export function Button({
  title,
  variant = "primary",
  icon,
  trailingIcon,
  loading,
  disabled,
  style,
  onPress,
}: {
  title: string;
  variant?: "primary" | "secondary";
  icon?: ReactNode;
  trailingIcon?: "arrowRight";
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  const secondary = variant === "secondary";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        {
          height: 56,
          borderRadius: 999,
          borderCurve: "continuous",
          borderWidth: secondary ? 1 : 0,
          borderColor: "#E5E7EB",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          backgroundColor: secondary ? "#FFFFFF" : "#FFC33F",
          opacity: disabled ? 0.4 : pressed ? 0.72 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color="#0B091A" />
      ) : (
        <>
          {icon}
          <Text variant="button">{title}</Text>
          {trailingIcon === "arrowRight" ? (
            <SymbolView
              name={{
                ios: "arrow.right",
                android: "arrow_forward",
                web: "arrow_forward",
              }}
              tintColor="#0B091A"
              size={22}
              style={{ position: "absolute", right: 20 }}
            />
          ) : null}
        </>
      )}
    </Pressable>
  );
}
