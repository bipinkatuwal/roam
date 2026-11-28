import { useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PressableScale } from "@/components/pressable-scale";
import { StayCard } from "@/components/stay-card";
import { StayDataStatus } from "@/components/stay-data-status";
import {
  StaySearchBar,
  type StaySearchInputRef,
} from "@/components/stay-search-bar";
import { ThemedText } from "@/components/themed-text";
import { useSanityStays } from "@/hooks/use-sanity-stays";
import { colors, spacing } from "@/theme";

export default function SearchScreen() {
  const params = useLocalSearchParams<{ query?: string | string[] }>();
  const routeQuery = Array.isArray(params.query)
    ? params.query[0] ?? ""
    : params.query ?? "";

  return <SearchResults key={routeQuery} initialQuery={routeQuery} />;
}

function SearchResults({ initialQuery }: { initialQuery: string }) {
  const insets = useSafeAreaInsets();
  const searchInput = useRef<StaySearchInputRef | null>(null);
  const [query, setQuery] = useState(initialQuery);
  const {
    stays: results,
    isLoading,
    error,
    retry,
  } = useSanityStays({ query, debounceMs: 250 });
  const resolvedResults = results ?? [];

  const clearSearch = () => {
    setQuery("");
    searchInput.current?.clear();
    searchInput.current?.focus();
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
      <View style={{ gap: spacing.xs }}>
        <ThemedText variant="heading">Find your next stay</ThemedText>
        <ThemedText variant="body" tone="secondary">
          Search cabins, beach homes, city stays, and more.
        </ThemedText>
      </View>

      <StaySearchBar
        ref={searchInput}
        value={query}
        onChangeText={setQuery}
        onSubmit={() => searchInput.current?.blur()}
        placeholder="Try a quiet cabin with a hot tub"
      />

      {__DEV__ ? (
        <View
          style={{
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            borderRadius: 16,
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
          alignItems: "center",
          justifyContent: "space-between",
          gap: spacing.md,
        }}
      >
        <ThemedText variant="title">
          {isLoading && !results
            ? "Finding stays…"
            : query.trim() && results
              ? `${results.length} stays for you`
              : "Explore stays"}
        </ThemedText>
        {query.trim() ? (
          <PressableScale
            accessibilityLabel="Clear search"
            onPress={clearSearch}
            style={{ minHeight: 44, justifyContent: "center" }}
          >
            <ThemedText
              variant="body"
              style={{
                color: colors.textSecondary,
                textDecorationLine: "underline",
              }}
            >
              Clear
            </ThemedText>
          </PressableScale>
        ) : null}
      </View>

      {isLoading && !results ? (
        <StayDataStatus
          title="Finding stays"
          message="Searching Roam's live listings."
        />
      ) : null}
      {error && !results ? (
        <StayDataStatus
          title="Could not load stays"
          message={error.message}
          onRetry={retry}
        />
      ) : null}
      {error && results ? (
        <StayDataStatus
          title="Could not refresh results"
          message={error.message}
          onRetry={retry}
          compact
        />
      ) : null}
      {!isLoading && !error && resolvedResults.length ? (
        <View style={{ gap: spacing.lg }}>
          {resolvedResults.map((stay) => (
            <StayCard key={stay.id} stay={stay} showPrice />
          ))}
        </View>
      ) : null}
      {!isLoading && !error && results && resolvedResults.length === 0 ? (
        <View
          style={{
            alignItems: "center",
            gap: spacing.sm,
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.section,
            borderRadius: 24,
            backgroundColor: colors.surfaceGray,
          }}
        >
          <ThemedText variant="title">No stays found</ThemedText>
          <ThemedText variant="body" tone="secondary" style={{ textAlign: "center" }}>
            Try a different description or clear your search to explore every stay.
          </ThemedText>
          <PressableScale
            accessibilityLabel="Clear search and show all stays"
            onPress={clearSearch}
            style={{
              minHeight: 48,
              justifyContent: "center",
              paddingHorizontal: spacing.xl,
              borderRadius: 999,
              backgroundColor: colors.primaryYellow,
            }}
          >
            <ThemedText variant="button">Show all stays</ThemedText>
          </PressableScale>
        </View>
      ) : null}
    </ScrollView>
  );
}
