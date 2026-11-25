import { Text } from "react-native";

export function Wordmark() {
  return (
    <Text
      accessibilityRole="header"
      style={{
        fontFamily: "Outfit_700Bold",
        fontSize: 56,
        lineHeight: 60,
        letterSpacing: -2,
        color: "#0B091A",
      }}
      // style={type.display}
    >
      roam
    </Text>
  );
}
