import {
  Text as RNText,
  type TextProps,
  type TextStyle,
} from "react-native";

const variants = {
  hero: {
    fontFamily: "Outfit_700Bold",
    fontSize: 40,
    lineHeight: 42,
    letterSpacing: -1,
  },
  lead: {
    fontFamily: "Outfit_400Regular",
    fontSize: 20,
    lineHeight: 26,
  },
  button: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 18,
    lineHeight: 22,
  },
  buttonSecondary: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 16,
    lineHeight: 20,
  },
} as const satisfies Record<string, TextStyle>;

export function Text({
  variant = "lead",
  tone = "primary",
  style,
  ...props
}: TextProps & {
  variant?: keyof typeof variants;
  tone?: "primary" | "muted";
  style?: TextStyle;
}) {
  return (
    <RNText
      {...props}
      style={[
        variants[variant],
        {
          color: tone === "muted" ? "#687290" : "#0B091A",
        },
        style,
      ]}
    />
  );
}
