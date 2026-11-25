import { Alert } from "@/components/alert";
import { Badge } from "@/components/badge";
import { Button } from "@/components/button";
import { FilterChip } from "@/components/filter-chip";
import { IconButton } from "@/components/icon-button";
import { Input } from "@/components/input";
import { ThemedText } from "@/components/themed-text";
import { Toggle } from "@/components/toggle";
import { colors, spacing } from "@/theme";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { ScrollView, View } from "react-native";

export default function Index() {
  const [selectedChip, setSelectedChip] = useState("Cabins");
  const [toggleValue, setToggleValue] = useState(true);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.surfaceWhite }}
      contentContainerStyle={{
        gap: spacing.xxl,
        padding: spacing.lg,
        paddingBottom: spacing.section,
      }}
    >
      <View style={{ gap: spacing.sm }}>
        <ThemedText variant="display">roam</ThemedText>
        <ThemedText variant="heading" tone="secondary">
          Find unforgettable stays
        </ThemedText>
      </View>

      <View style={{ gap: spacing.md }}>
        <ThemedText variant="title">Typography</ThemedText>
        <ThemedText variant="heading">Modern Cabin with Hot Tub</ThemedText>
        <ThemedText variant="body" tone="secondary">
          Lake Arrowhead, CA
        </ThemedText>
      </View>

      <View style={{ gap: spacing.md }}>
        <ThemedText variant="title">Buttons</ThemedText>
        <Button title="Book this stay" />
        <Button title="Continue with Google" variant="secondary" />
      </View>

      <View style={{ gap: spacing.md }}>
        <ThemedText variant="title">Input fields</ThemedText>
        <Input placeholder="Cabins in California" />
        <Input focused placeholder="Joanna Smith" />
      </View>

      <View style={{ gap: spacing.md }}>
        <ThemedText variant="title">Filter chips</ThemedText>
        <View
          style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}
        >
          {["Cabins", "Under $300", "Pet Friendly", "Quiet"].map((chip) => (
            <FilterChip
              key={chip}
              label={chip}
              selected={selectedChip === chip}
              onPress={() => setSelectedChip(chip)}
            />
          ))}
        </View>
      </View>

      <View style={{ gap: spacing.md }}>
        <ThemedText variant="title">Badges and controls</ThemedText>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
          }}
        >
          <Badge label="Guest Favorite" tone="yellow" />
          <Badge label="New" />
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
          }}
        >
          <Toggle value={toggleValue} onValueChange={setToggleValue} />
          <IconButton
            accessibilityLabel="Favorite"
            icon={
              <SymbolView
                name={{
                  ios: "heart.fill",
                  android: "favorite",
                  web: "favorite",
                }}
                tintColor={colors.textPrimary}
                size={20}
              />
            }
            selected
          />
        </View>
      </View>

      <View style={{ gap: spacing.md }}>
        <ThemedText variant="title">Status</ThemedText>
        <Alert message="Account created successfully" />
        <Alert tone="error" message="Something went wrong. Please try again." />
      </View>
    </ScrollView>
  );
}
