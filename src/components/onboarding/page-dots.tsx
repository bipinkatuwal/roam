import { View } from "react-native";

export function PageDots({
  count,
  index,
}: {
  count: number;
  index: number;
}) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 1, max: count, now: index + 1 }}
      style={{ flexDirection: "row", gap: 5 }}
    >
      {Array.from({ length: count }).map((_, dotIndex) => (
        <View
          key={dotIndex}
          style={{
            width: dotIndex === index ? 30 : 18,
            height: 6,
            borderRadius: 999,
            backgroundColor: dotIndex === index ? "#CBBFFF" : "#E4E6EC",
          }}
        />
      ))}
    </View>
  );
}
