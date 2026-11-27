import { ScrollView, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { colors, radius, spacing } from "@/theme";

export default function TripsScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.surfaceWhite }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        flexGrow: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: spacing.xxl,
        paddingTop:
          process.env.EXPO_OS === "android"
            ? insets.top + spacing.lg
            : spacing.lg,
        paddingBottom: spacing.xxxl,
        gap: spacing.md,
      }}
    >
      <StatusBar style="dark" />
      <View
        style={{
          width: 76,
          height: 76,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: radius.xl,
          backgroundColor: colors.surfaceGray,
        }}
      >
        <SymbolView
          name={{ ios: "calendar", android: "calendar_month", web: "calendar_month" }}
          tintColor={colors.textPrimary}
          size={34}
        />
      </View>
      <ThemedText variant="heading" style={{ textAlign: "center" }}>
        Your trips will live here
      </ThemedText>
      <ThemedText
        variant="body"
        tone="secondary"
        style={{ maxWidth: 300, textAlign: "center" }}
      >
        When you book a stay, you’ll find its details and dates here.
      </ThemedText>
    </ScrollView>
  );
}
