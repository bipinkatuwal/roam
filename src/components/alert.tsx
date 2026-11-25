import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { colors, radius, spacing } from "@/theme";
import { ThemedText } from "./themed-text";

export function Alert({
  message,
  tone = "success",
  style,
  onDismiss,
}: {
  message: string;
  tone?: "success" | "error";
  style?: StyleProp<ViewStyle>;
  onDismiss?: () => void;
}) {
  const toneColor = tone === "success" ? colors.success : colors.error;
  const background =
    tone === "success" ? "#EAF8F2" : "rgba(239, 68, 68, 0.10)";

  return (
    <View
      style={[
        {
          minHeight: 48,
          borderRadius: radius.sm,
          borderCurve: "continuous",
          backgroundColor: background,
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.sm,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.sm,
        },
        style,
      ]}
    >
      <View
        style={{
          width: 20,
          height: 20,
          borderRadius: radius.full,
          backgroundColor: toneColor,
        }}
      />
      <ThemedText style={{ flex: 1 }} variant="caption">
        {message}
      </ThemedText>
      {onDismiss ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss alert"
          onPress={onDismiss}
          hitSlop={8}
        >
          <ThemedText variant="title" tone="secondary">
            ×
          </ThemedText>
        </Pressable>
      ) : null}
    </View>
  );
}
