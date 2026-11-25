import { View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Button, Text } from "@/components/ui";

export function AuthSuccess({
  title,
  message,
  onBack,
}: {
  title: string;
  message: string;
  onBack: () => void;
}) {
  return (
    <View className="items-center px-2">
      <View
        className="h-20 w-20 items-center justify-center rounded-full"
        style={{ backgroundColor: "#EAF8F2" }}
      >
        <SymbolView
          name={{
            ios: "checkmark",
            android: "check",
            web: "check",
          }}
          tintColor="#0B9F6E"
          size={38}
        />
      </View>
      <Text variant="hero" className="mt-6 text-center">
        {title}
      </Text>
      <Text tone="muted" className="mt-3 text-center">
        {message}
      </Text>
      <View className="mt-8 w-full">
        <Button title="Continue" onPress={onBack} />
      </View>
    </View>
  );
}
