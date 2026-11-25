import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";
import { Wordmark } from "@/components/brand/wordmark";

export function AuthHeader() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-row items-center justify-between"
      style={{ paddingTop: insets.top + 16 }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace("/");
        }}
        className="h-14 w-14 items-center justify-center rounded-full bg-white active:opacity-70"
        style={{
          borderWidth: 1,
          borderColor: "#F2F3F7",
          shadowColor: "#0B091A",
          shadowOpacity: 0.06,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
        }}
      >
        <SymbolView
          name={{
            ios: "chevron.left",
            android: "arrow_back",
            web: "arrow_back",
          }}
          tintColor="#0B091A"
          size={22}
        />
      </Pressable>

      <Wordmark />
    </View>
  );
}
