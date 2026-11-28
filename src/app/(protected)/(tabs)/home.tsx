import { useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { useUser } from "@clerk/expo";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Wordmark } from "@/components/brand/wordmark";
import { PressableScale } from "@/components/pressable-scale";
import { StayCard } from "@/components/stay-card";
import { StayDataStatus } from "@/components/stay-data-status";
import {
  StaySearchBar,
  type StaySearchInputRef,
} from "@/components/stay-search-bar";
import { ThemedText } from "@/components/themed-text";
import { type StayCategory } from "@/data/sanity-stays";
import { useSanityStays } from "@/hooks/use-sanity-stays";
import { colors, radius, spacing } from "@/theme";

const exampleQuery = "quiet pet friendly cabin with hot tub";

const categoryOptions = [
  {
    label: "All Stays",
    icon: { ios: "house.fill", android: "home", web: "home" },
  },
  { label: "Cabins", icon: { ios: "leaf.fill", android: "forest", web: "forest" } },
  {
    label: "Beach",
    icon: { ios: "water.waves", android: "beach_access", web: "beach_access" },
  },
  {
    label: "City",
    icon: { ios: "building.2.fill", android: "location_city", web: "location_city" },
  },
  {
    label: "Villas",
    icon: { ios: "sun.max.fill", android: "villa", web: "villa" },
  },
] as const;

type HomeCategory = StayCategory | "All Stays";

export default function HomeScreen() {
  const { user } = useUser();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const searchInput = useRef<StaySearchInputRef | null>(null);
  const [query, setQuery] = useState(exampleQuery);
  const [category, setCategory] = useState<HomeCategory>("All Stays");
  const [avatarFailed, setAvatarFailed] = useState(false);
  const {
    stays: visibleStays,
    isLoading,
    error,
    retry,
  } = useSanityStays({
    category: category === "All Stays" ? undefined : category,
  });
  const firstName = user?.firstName?.trim() || "Joanna";
  const avatarInitial = firstName.slice(0, 1).toUpperCase();
  const avatarUrl = user?.imageUrl;

  const openSearch = (searchQuery = query) => {
    const trimmedQuery = searchQuery.trim();
    searchInput.current?.blur();
    router.push({ pathname: "/search", params: { query: trimmedQuery } });
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.surfaceWhite }}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: spacing.xxl,
        paddingTop:
          process.env.EXPO_OS === "android"
            ? insets.top + spacing.lg
            : spacing.lg,
        paddingBottom: spacing.xxxl,
        gap: spacing.lg,
      }}
    >
      <StatusBar style="dark" />

      <View
        style={{
          minHeight: 64,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Wordmark />
        <PressableScale
          accessibilityLabel="Open your profile"
          onPress={() => router.push("/account")}
          style={{
            width: 64,
            height: 64,
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            borderRadius: radius.full,
            backgroundColor: colors.primaryYellow,
          }}
        >
          {avatarUrl && !avatarFailed ? (
            <Image
              source={{ uri: avatarUrl }}
              contentFit="cover"
              onError={() => setAvatarFailed(true)}
              style={{ width: "100%", height: "100%" }}
            />
          ) : (
            <ThemedText variant="title">{avatarInitial}</ThemedText>
          )}
        </PressableScale>
      </View>

      <View style={{ gap: spacing.xs }}>
        <ThemedText
          variant="body"
          tone="secondary"
          style={{ fontFamily: "Outfit_600SemiBold", fontSize: 18 }}
        >
          Hey, {firstName} 👋
        </ThemedText>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
          }}
        >
          <ThemedText
            variant="heading"
            style={{
              flex: 1,
              fontSize: 36,
              lineHeight: 36,
              letterSpacing: -1.5,
            }}
          >
            Find your{"\n"}next stay
          </ThemedText>
          <PressableScale
            accessibilityLabel="Focus stay search"
            onPress={() => searchInput.current?.focus()}
            style={{
              width: 64,
              height: 64,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: radius.xl,
              backgroundColor: colors.surfaceGray,
            }}
          >
            <SymbolView
              name={{ ios: "magnifyingglass", android: "search", web: "search" }}
              tintColor={colors.textPrimary}
              size={28}
            />
          </PressableScale>
        </View>
      </View>

      <StaySearchBar
        ref={searchInput}
        value={query}
        onChangeText={setQuery}
        onSubmit={() => openSearch()}
        placeholder="Describe the stay you have in mind"
      />

      {__DEV__ ? (
        <View
          style={{
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            borderRadius: radius.md,
            backgroundColor: colors.surfaceGray,
          }}
        >
          <ThemedText variant="caption" tone="secondary" selectable>
            Demo listings · fictional sample stays
          </ThemedText>
        </View>
      ) : null}

      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: spacing.sm,
        }}
      >
        {categoryOptions.map((option) => {
          const selected = category === option.label;

          return (
            <PressableScale
              key={option.label}
              accessibilityLabel={`${option.label} stays`}
              selected={selected}
              onPress={() => setCategory(option.label)}
              style={{
                minHeight: 48,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: spacing.sm,
                paddingHorizontal: spacing.md,
                borderRadius: radius.full,
                backgroundColor: selected
                  ? colors.primaryYellow
                  : colors.surfaceGray,
              }}
            >
              <SymbolView
                name={option.icon}
                tintColor={colors.textPrimary}
                size={22}
              />
              <ThemedText variant="body">{option.label}</ThemedText>
            </PressableScale>
          );
        })}
      </View>

      {isLoading && !visibleStays ? (
        <StayDataStatus
          title="Loading stays"
          message="Finding listings from Roam."
        />
      ) : null}
      {error && !visibleStays ? (
        <StayDataStatus
          title="Could not load stays"
          message={error.message}
          onRetry={retry}
        />
      ) : null}
      {error && visibleStays ? (
        <StayDataStatus
          title="Could not refresh stays"
          message={error.message}
          onRetry={retry}
          compact
        />
      ) : null}
      {!isLoading && !error && visibleStays?.length === 0 ? (
        <StayDataStatus
          title="No stays available yet"
          message={
            __DEV__
              ? "There are no sample listings in this category."
              : "New stays are on the way. Check back soon."
          }
        />
      ) : null}
      {visibleStays?.length ? (
        <View style={{ gap: spacing.lg }}>
          {visibleStays.map((stay) => (
            <StayCard
              key={stay.id}
              stay={stay}
              onPress={() =>
                router.push({
                  pathname: "/stay/[id]",
                  params: { id: stay.id },
                })
              }
            />
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}
