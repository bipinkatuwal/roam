import type { TextStyle } from "react-native";

export const fontFamilies = {
  regular: "Outfit_400Regular",
  medium: "Outfit_500Medium",
  semibold: "Outfit_600SemiBold",
  bold: "Outfit_700Bold",
} as const;

export const type = {
  display: {
    fontFamily: fontFamilies.bold,
    fontSize: 54,
    lineHeight: 54,
  },
  heading: {
    fontFamily: fontFamilies.bold,
    fontSize: 32,
    lineHeight: 38,
  },
  title: {
    fontFamily: fontFamilies.semibold,
    fontSize: 22,
    lineHeight: 26,
  },
  body: {
    fontFamily: fontFamilies.regular,
    fontSize: 17,
    lineHeight: 20,
  },
  caption: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    lineHeight: 16,
  },
  button: {
    fontFamily: fontFamilies.semibold,
    fontSize: 17,
    lineHeight: 20,
  },
} as const satisfies Record<string, TextStyle>;
