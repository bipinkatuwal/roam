import {
  useMemo,
  useRef,
  useState,
  type ElementRef,
} from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { SymbolView } from "expo-symbols";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PressableScale } from "@/components/pressable-scale";
import { SearchFilterSheet } from "@/components/search-filter-sheet";
import {
  SEARCH_SORT_OPTIONS,
  SearchSortSheet,
} from "@/components/search-sort-sheet";
import { SearchStayRow } from "@/components/search-stay-row";
import { StayDataStatus } from "@/components/stay-data-status";
import { ThemedText } from "@/components/themed-text";
import {
  parseStaySearch,
  reconcileStaySearchFilters,
  type StayFilters,
  type StaySortOrder,
} from "@/data/sanity-stays";
import { useSanityStays } from "@/hooks/use-sanity-stays";
import { colors, radius, spacing } from "@/theme";

const EMPTY_FILTERS: StayFilters = { amenities: [] };
function getEffectiveFilters(
  query: string,
  filters: StayFilters,
): StayFilters {
  const parsed = parseStaySearch(query);
  return {
    maxRate: filters.maxRate ?? parsed.maxRate,
    guests: filters.guests ?? parsed.guests,
    stayType: filters.stayType ?? parsed.stayType,
    amenities: [
      ...new Set([...parsed.amenities, ...filters.amenities]),
    ],
    petPolicy: filters.petPolicy ?? parsed.petPolicy,
    place: filters.place ?? parsed.place,
  };
}

function removeQueryPhrase(query: string, pattern: RegExp): string {
  return query.replace(new RegExp(pattern.source, `${pattern.flags}g`), " ")
    .replace(/\s+/g, " ")
    .trim();
}

export default function SearchScreen() {
  const params = useLocalSearchParams<{ query?: string | string[] }>();
  const routeQuery = Array.isArray(params.query)
    ? params.query[0] ?? ""
    : params.query ?? "";

  return <SearchResults key={routeQuery} initialQuery={routeQuery} />;
}

function SearchResults({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const searchInput = useRef<ElementRef<typeof TextInput> | null>(null);
  const [query, setQuery] = useState(initialQuery);
  const [filters, setFilters] = useState<StayFilters>(EMPTY_FILTERS);
  const [filterDraft, setFilterDraft] =
    useState<StayFilters>(EMPTY_FILTERS);
  const [isFilterSheetOpen, setFilterSheetOpen] = useState(false);
  const [isSortSheetOpen, setSortSheetOpen] = useState(false);
  const [softIntentTerms, setSoftIntentTerms] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<StaySortOrder>("bestMatch");
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(
    () => new Set(),
  );
  const parsedQuery = useMemo(() => parseStaySearch(query), [query]);
  const effectiveFilters = useMemo(
    () => getEffectiveFilters(query, filters),
    [filters, query],
  );
  const {
    stays,
    isLoading,
    error,
    retry,
  } = useSanityStays({
    query,
    filters,
    softIntentTerms,
    sortBy,
    debounceMs: 250,
  });

  const selectedQuiet =
    parsedQuery.softQuery.split(/\s+/).includes("quiet") ||
    softIntentTerms.includes("quiet");
  const selectedSortLabel =
    SEARCH_SORT_OPTIONS.find((option) => option.value === sortBy)?.label ??
    SEARCH_SORT_OPTIONS[0].label;

  const applyQuickFilters = (nextFilters: StayFilters) => {
    setQuery(reconcileStaySearchFilters(query, nextFilters));
    setFilters(nextFilters);
  };

  const toggleCabins = () => {
    const selected = effectiveFilters.stayType === "cabin";
    applyQuickFilters({
      ...effectiveFilters,
      stayType: selected ? undefined : "cabin",
    });
  };

  const toggleUnderThreeHundred = () => {
    const selected =
      effectiveFilters.maxRate !== undefined &&
      effectiveFilters.maxRate <= 300;
    applyQuickFilters({
      ...effectiveFilters,
      maxRate: selected ? undefined : 300,
    });
  };

  const togglePetFriendly = () => {
    const selected = effectiveFilters.petPolicy === "allowed";
    applyQuickFilters({
      ...effectiveFilters,
      petPolicy: selected ? undefined : "allowed",
    });
  };

  const toggleQuiet = () => {
    if (selectedQuiet) {
      setQuery(removeQueryPhrase(query, /\bquiet\b/i));
      setSoftIntentTerms((current) =>
        current.filter((term) => term.toLowerCase() !== "quiet"),
      );
    } else {
      setSoftIntentTerms((current) =>
        current.some((term) => term.toLowerCase() === "quiet")
          ? current
          : [...current, "quiet"],
      );
    }
  };

  const openFilters = () => {
    setFilterDraft(getEffectiveFilters(query, filters));
    setFilterSheetOpen(true);
  };

  const applyFilterDraft = () => {
    const nextFilters = {
      ...filterDraft,
      amenities: [...filterDraft.amenities],
    };
    setQuery(reconcileStaySearchFilters(query, nextFilters));
    setFilters(nextFilters);
    setFilterSheetOpen(false);
  };

  const clearFilterDraft = () => {
    setFilterDraft({
      ...filterDraft,
      stayType: undefined,
      maxRate: undefined,
      petPolicy: undefined,
      amenities: [],
    });
  };

  const toggleFavorite = (stayId: string) => {
    setFavoriteIds((current) => {
      const next = new Set(current);
      if (next.has(stayId)) next.delete(stayId);
      else next.add(stayId);
      return next;
    });
  };

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/home");
  };

  const activeFilterCount =
    (effectiveFilters.stayType ? 1 : 0) +
    (effectiveFilters.maxRate !== undefined ? 1 : 0) +
    (effectiveFilters.petPolicy ? 1 : 0) +
    effectiveFilters.amenities.length;

  const listHeader = (
    <View style={{ gap: spacing.lg }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.sm,
        }}
      >
        <PressableScale
          accessibilityLabel="Go back"
          onPress={goBack}
          style={{
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: radius.full,
            backgroundColor: colors.searchNeutral,
          }}
        >
          <SymbolView
            name={{ ios: "chevron.left", android: "arrow_back", web: "arrow_back" }}
            tintColor={colors.textPrimary}
            size={20}
          />
        </PressableScale>

        <View
          style={{
            minHeight: 48,
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
            paddingHorizontal: spacing.md,
            borderRadius: radius.full,
            backgroundColor: colors.searchNeutral,
          }}
        >
          <SymbolView
            name={{ ios: "magnifyingglass", android: "search", web: "search" }}
            tintColor={colors.textSecondary}
            size={18}
          />
          <TextInput
            ref={searchInput}
            accessibilityLabel="Search stays"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => searchInput.current?.blur()}
            placeholder="Search stays"
            placeholderTextColor={colors.textSecondary}
            returnKeyType="search"
            autoCapitalize="sentences"
            autoCorrect
            style={{
              flex: 1,
              minHeight: 44,
              paddingVertical: 0,
              color: colors.textPrimary,
              fontFamily: "Outfit_500Medium",
              fontSize: 15,
            }}
          />
        </View>

        <PressableScale
          accessibilityLabel={
            activeFilterCount > 0
              ? `Open filters, ${activeFilterCount} active`
              : "Open filters"
          }
          onPress={openFilters}
          style={{
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: radius.full,
            backgroundColor: colors.searchNeutral,
          }}
        >
          <SymbolView
            name={{
              ios: "slider.horizontal.3",
              android: "tune",
              web: "tune",
            }}
            tintColor={colors.textPrimary}
            size={20}
          />
          {activeFilterCount > 0 ? (
            <View
              style={{
                position: "absolute",
                top: 7,
                right: 7,
                width: 7,
                height: 7,
                borderRadius: radius.full,
                backgroundColor: colors.searchActive,
              }}
            />
          ) : null}
        </PressableScale>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: spacing.sm, paddingRight: spacing.sm }}
      >
        <SearchQuickChip
          label="Cabins"
          selected={effectiveFilters.stayType === "cabin"}
          onPress={toggleCabins}
        />
        <SearchQuickChip
          label="Under $300"
          selected={
            effectiveFilters.maxRate !== undefined &&
            effectiveFilters.maxRate <= 300
          }
          onPress={toggleUnderThreeHundred}
        />
        <SearchQuickChip
          label="Pet Friendly"
          selected={effectiveFilters.petPolicy === "allowed"}
          onPress={togglePetFriendly}
        />
        <SearchQuickChip
          label="Quiet"
          selected={selectedQuiet}
          onPress={toggleQuiet}
        />
      </ScrollView>

      {__DEV__ ? (
        <View
          style={{
            alignSelf: "flex-start",
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.xs,
            borderRadius: radius.full,
            backgroundColor: colors.surfaceGray,
          }}
        >
          <ThemedText variant="caption" tone="secondary">
            Demo · fictional sample stays
          </ThemedText>
        </View>
      ) : null}

      <View
        style={{
          minHeight: 38,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: spacing.sm,
        }}
      >
        <ThemedText
          variant="body"
          style={{ fontFamily: "Outfit_600SemiBold", fontSize: 16 }}
        >
          {isLoading && !stays
            ? "Finding stays…"
            : `${stays?.length ?? 0} ${stays?.length === 1 ? "stay" : "stays"}`}
        </ThemedText>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xs,
          }}
        >
          <PressableScale
            accessibilityLabel={`Sort by ${selectedSortLabel}`}
            onPress={() => setSortSheetOpen(true)}
            style={{
              minHeight: 40,
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.xs,
            }}
          >
            <ThemedText variant="caption" tone="secondary">
              Sort by
            </ThemedText>
            <ThemedText
              variant="caption"
              style={{ fontFamily: "Outfit_600SemiBold" }}
            >
              {selectedSortLabel}
            </ThemedText>
            <SymbolView
              name={{
                ios: "chevron.down",
                android: "keyboard_arrow_down",
                web: "keyboard_arrow_down",
              }}
              tintColor={colors.textPrimary}
              size={16}
            />
          </PressableScale>
        </View>
      </View>

      {error && stays ? (
        <StayDataStatus
          title="Could not refresh results"
          message={error.message}
          onRetry={retry}
          compact
        />
      ) : null}
    </View>
  );

  const emptyState =
    isLoading && !stays ? (
      <StayDataStatus
        title="Finding stays"
        message="Searching Roam's live listings."
      />
    ) : error && !stays ? (
      <StayDataStatus
        title="Could not load stays"
        message={error.message}
        onRetry={retry}
      />
    ) : !isLoading && !error && stays?.length === 0 ? (
      <View
        style={{
          alignItems: "center",
          gap: spacing.sm,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.section,
          borderRadius: radius.xl,
          backgroundColor: colors.surfaceGray,
        }}
      >
        <ThemedText variant="title">No stays found</ThemedText>
        <ThemedText
          variant="body"
          tone="secondary"
          style={{ textAlign: "center" }}
        >
          Try a different description or clear filters to see more stays.
        </ThemedText>
        <PressableScale
          accessibilityLabel="Clear filters and show stays"
          onPress={() => {
            setFilters(EMPTY_FILTERS);
            setSoftIntentTerms([]);
            setQuery("");
          }}
          style={{
            minHeight: 48,
            justifyContent: "center",
            paddingHorizontal: spacing.xl,
            borderRadius: radius.full,
            backgroundColor: colors.primaryYellow,
          }}
        >
          <ThemedText variant="button">Show all stays</ThemedText>
        </PressableScale>
      </View>
    ) : undefined;

  return (
    <View style={{ flex: 1, backgroundColor: colors.surfaceWhite }}>
      <StatusBar style="dark" />
      <FlatList
        data={stays ?? []}
        keyExtractor={(stay) => stay.id}
        renderItem={({ item }) => (
          <SearchStayRow
            stay={item}
            isFavorite={favoriteIds.has(item.id)}
            onToggleFavorite={() => toggleFavorite(item.id)}
            onPress={() =>
              router.push({
                pathname: "/stay/[id]",
                params: { id: item.id },
              })
            }
          />
        )}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={emptyState}
        ItemSeparatorComponent={() => (
          <View style={{ height: 1, backgroundColor: colors.borderGray }} />
        )}
        refreshControl={
          <RefreshControl
            refreshing={isLoading && !!stays}
            onRefresh={retry}
            tintColor={colors.searchActive}
          />
        }
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: spacing.lg,
          paddingTop:
            process.env.EXPO_OS === "android"
              ? insets.top + spacing.md
              : spacing.md,
          paddingBottom: spacing.xxxl,
        }}
      />
      <SearchFilterSheet
        isPresented={isFilterSheetOpen}
        draft={filterDraft}
        onDismiss={() => setFilterSheetOpen(false)}
        onDraftChange={setFilterDraft}
        onApply={applyFilterDraft}
        onClear={clearFilterDraft}
      />
      <SearchSortSheet
        isPresented={isSortSheetOpen}
        selectedValue={sortBy}
        onDismiss={() => setSortSheetOpen(false)}
        onSelect={(value) => {
          setSortBy(value);
          setSortSheetOpen(false);
        }}
      />
    </View>
  );
}

function SearchQuickChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} filter`}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 38,
        justifyContent: "center",
        paddingHorizontal: spacing.lg,
        borderRadius: radius.full,
        backgroundColor: selected ? colors.searchActive : colors.searchNeutral,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <ThemedText
        variant="caption"
        style={{
          fontFamily: selected ? "Outfit_600SemiBold" : "Outfit_500Medium",
          fontSize: 13,
        }}
      >
        {label}
      </ThemedText>
    </Pressable>
  );
}
