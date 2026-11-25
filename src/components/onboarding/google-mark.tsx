import { Image } from "expo-image";

export function GoogleMark() {
  return (
    <Image
      source={require("../../../assets/images/google-g.svg")}
      style={{ width: 22, height: 22 }}
      contentFit="contain"
      accessibilityLabel="Google"
    />
  );
}
