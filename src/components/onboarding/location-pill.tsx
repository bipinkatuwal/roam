import { Pressable, Text, type StyleProp, type ViewStyle } from "react-native";
import { SymbolView } from "expo-symbols";

export function LocationPill({
  label,
  style,
}: {
  label: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        {
          minHeight: 44,
          borderRadius: 999,
          borderCurve: "continuous",
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingHorizontal: 16,
          backgroundColor: "rgba(11, 9, 26, 0.78)",
        },
        style,
      ]}
    >
      <SymbolView
        name={{
          ios: "location.fill",
          android: "location_on",
          web: "location_on",
        }}
        tintColor="#FFFFFF"
        size={18}
      />
      <Text
        style={{
          fontFamily: "Outfit_500Medium",
          fontSize: 16,
          color: "#FFFFFF",
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
