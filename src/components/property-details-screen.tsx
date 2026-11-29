import { BottomSheet, RNHostView } from "@expo/ui";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  Share,
  View,
  useWindowDimensions,
} from "react-native";
import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PressableScale } from "@/components/pressable-scale";
import {
  stayAmenityBadges,
  stayPetPolicyBadges,
  type StayBadge,
  type StayBadgeIcon,
} from "@/components/stay-badge-data";
import { StayDataStatus } from "@/components/stay-data-status";
import { ThemedText } from "@/components/themed-text";
import type { StayDetails, StayDetailsPolicy } from "@/data/sanity-stays";
import { useSanityStayDetails } from "@/hooks/use-sanity-stay-details";
import { colors, radius, spacing } from "@/theme";

type DetailsSheet = "policies" | "cancellation" | "host" | null;

const factIcons: Record<
  "guests" | "bedrooms" | "beds" | "bathrooms",
  StayBadgeIcon
> = {
  guests: { ios: "person.2.fill", android: "group", web: "group" },
  bedrooms: { ios: "bed.double.fill", android: "bed", web: "bed" },
  beds: { ios: "bed.double.fill", android: "bed", web: "bed" },
  bathrooms: { ios: "shower.fill", android: "shower", web: "shower" },
};

function formatCount(value: number, noun: string): string {
  const formatted = value.toLocaleString("en-US");
  return `${formatted} ${noun}${value === 1 ? "" : "s"}`;
}

function formatNightlyPrice(stay: StayDetails): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: stay.currency,
    maximumFractionDigits: 2,
  }).format(stay.nightlyPrice);
}

function DetailsStatus({
  title,
  message,
  isLoading = false,
  onRetry,
  onBack,
}: {
  title: string;
  message: string;
  isLoading?: boolean;
  onRetry?: () => void;
  onBack: () => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: colors.surfaceWhite }}>
      <StatusBar style="dark" />
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{
          flexGrow: 1,
          gap: spacing.xl,
          paddingHorizontal: spacing.xxl,
          paddingTop: insets.top + spacing.md,
          paddingBottom: insets.bottom + spacing.xxl,
        }}
      >
        <PressableScale
          accessibilityLabel="Go back"
          onPress={onBack}
          style={{
            width: 48,
            height: 48,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: radius.full,
            backgroundColor: colors.surfaceGray,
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
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {isLoading ? (
            <View style={{ alignItems: "center", gap: spacing.md }}>
              <ActivityIndicator color={colors.searchActive} />
              <ThemedText variant="body" tone="secondary">
                {message}
              </ThemedText>
            </View>
          ) : (
            <StayDataStatus
              title={title}
              message={message}
              onRetry={onRetry}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function DetailsIconButton({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: StayBadgeIcon;
  onPress: () => void;
}) {
  return (
    <PressableScale
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        width: 48,
        height: 48,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: radius.full,
        backgroundColor: colors.glass,
      }}
    >
      <SymbolView name={icon} tintColor={colors.textPrimary} size={20} />
    </PressableScale>
  );
}

function PhotoGallery({
  stay,
  topInset,
  currentPhotoIndex,
  onPhotoIndexChange,
  onBack,
  onShare,
  isFavorite,
  onToggleFavorite,
}: {
  stay: StayDetails;
  topInset: number;
  currentPhotoIndex: number;
  onPhotoIndexChange: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  onBack: () => void;
  onShare: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}) {
  const { width } = useWindowDimensions();
  const [failedPhotos, setFailedPhotos] = useState<Set<number>>(
    () => new Set(),
  );
  const galleryHeight = Math.min(width * 0.94, 420);

  return (
    <View
      style={{
        height: galleryHeight,
        backgroundColor: colors.surfaceGray,
      }}
    >
      {stay.photos.length > 0 ? (
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onPhotoIndexChange}
          style={{ height: galleryHeight }}
        >
          {stay.photos.map((photo, index) => (
            <View
              key={`${photo.url}-${index}`}
              style={{
                width,
                height: galleryHeight,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: colors.surfaceGray,
              }}
            >
              {failedPhotos.has(index) ? (
                <PhotoUnavailable />
              ) : (
                <Image
                  source={{ uri: photo.url }}
                  contentFit="cover"
                  accessibilityLabel={photo.alt}
                  onError={() =>
                    setFailedPhotos((current) => new Set(current).add(index))
                  }
                  style={{ position: "absolute", inset: 0 }}
                />
              )}
            </View>
          ))}
        </ScrollView>
      ) : (
        <PhotoUnavailable />
      )}

      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          paddingTop: topInset + spacing.sm,
          paddingHorizontal: spacing.lg,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <DetailsIconButton
            label="Go back"
            icon={{ ios: "chevron.left", android: "arrow_back", web: "arrow_back" }}
            onPress={onBack}
          />
          <View style={{ flexDirection: "row", gap: spacing.sm }}>
            <DetailsIconButton
              label="Share this stay"
              icon={{
                ios: "square.and.arrow.up",
                android: "share",
                web: "share",
              }}
              onPress={onShare}
            />
            <DetailsIconButton
              label={isFavorite ? "Remove from saved stays" : "Save this stay"}
              icon={{
                ios: isFavorite ? "heart.fill" : "heart",
                android: isFavorite ? "favorite" : "favorite_border",
                web: isFavorite ? "favorite" : "favorite_border",
              }}
              onPress={onToggleFavorite}
            />
          </View>
        </View>
      </View>

      {stay.photos.length > 0 ? (
        <View
          accessibilityLabel={`Photo ${currentPhotoIndex + 1} of ${stay.photos.length}`}
          style={{
            position: "absolute",
            right: spacing.lg,
            bottom: spacing.lg,
            minHeight: 36,
            justifyContent: "center",
            paddingHorizontal: spacing.md,
            borderRadius: radius.full,
            backgroundColor: colors.imageScrim,
          }}
        >
          <ThemedText variant="caption" tone="inverse">
            {currentPhotoIndex + 1} / {stay.photos.length}
          </ThemedText>
        </View>
      ) : null}
    </View>
  );
}

function PhotoUnavailable() {
  return (
    <View
      accessibilityLabel="Photo unavailable"
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.sm,
        backgroundColor: colors.surfaceGray,
      }}
    >
      <SymbolView
        name={{ ios: "photo", android: "image", web: "image" }}
        tintColor={colors.textTertiary}
        size={40}
      />
      <ThemedText variant="caption" tone="secondary">
        Photo unavailable
      </ThemedText>
    </View>
  );
}

function DetailFacts({ stay }: { stay: StayDetails }) {
  const facts = [
    { key: "guests" as const, label: formatCount(stay.guests, "guest") },
    { key: "bedrooms" as const, label: formatCount(stay.bedrooms, "bedroom") },
    { key: "beds" as const, label: formatCount(stay.beds, "bed") },
    {
      key: "bathrooms" as const,
      label: formatCount(stay.bathrooms, "bathroom"),
    },
  ];

  const badges: StayBadge[] = [
    ...(stay.petPolicy ? [stayPetPolicyBadges[stay.petPolicy]] : []),
    ...stay.amenities
      .map((amenity) => stayAmenityBadges[amenity])
      .filter((badge): badge is StayBadge => badge !== undefined),
  ].slice(0, 4);

  return (
    <View style={{ gap: spacing.lg }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          gap: spacing.xs,
        }}
      >
        {facts.map(({ key, label }) => (
          <View
            key={key}
            style={{
              flex: 1,
              minHeight: 68,
              alignItems: "center",
              justifyContent: "center",
              gap: spacing.xs,
            }}
          >
            <SymbolView
              name={factIcons[key]}
              tintColor={colors.textSecondary}
              size={20}
            />
            <ThemedText
              variant="caption"
              tone="secondary"
              style={{ textAlign: "center", fontVariant: ["tabular-nums"] }}
            >
              {label}
            </ThemedText>
          </View>
        ))}
      </View>

      {badges.length > 0 ? (
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: spacing.sm,
          }}
        >
          {badges.map((badge) => (
            <View
              key={badge.label}
              style={{
                minHeight: 36,
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.xs,
                paddingHorizontal: spacing.md,
                borderRadius: radius.full,
                backgroundColor: colors.surfaceGray,
              }}
            >
              <SymbolView
                name={badge.icon}
                tintColor={colors.textPrimary}
                size={16}
              />
              <ThemedText variant="caption">{badge.label}</ThemedText>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function PolicyCard({
  title,
  description,
  accessibilityLabel,
  icon,
  onPress,
}: {
  title: string;
  description: string;
  accessibilityLabel: string;
  icon: StayBadgeIcon;
  onPress: () => void;
}) {
  return (
    <PressableScale
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={{
        minHeight: 88,
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        padding: spacing.md,
        borderRadius: radius.lg,
        backgroundColor: colors.propertyPolicySurface,
      }}
    >
      <View
        style={{
          width: 44,
          height: 44,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: radius.md,
          backgroundColor: colors.propertyPolicyAccent,
        }}
      >
        <SymbolView name={icon} tintColor={colors.onTint} size={20} />
      </View>
      <View style={{ flex: 1, gap: spacing.xs }}>
        <ThemedText variant="button">{title}</ThemedText>
        <ThemedText variant="caption" tone="secondary" numberOfLines={2}>
          {description}
        </ThemedText>
      </View>
      <SymbolView
        name={{ ios: "chevron.right", android: "chevron_right", web: "chevron_right" }}
        tintColor={colors.propertyPolicyAccent}
        size={18}
      />
    </PressableScale>
  );
}

function PolicyText({ policy }: { policy: StayDetailsPolicy }) {
  return (
    <View style={{ gap: spacing.sm }}>
      <ThemedText variant="button" selectable>
        {policy.title}
      </ThemedText>
      {__DEV__ && policy.isSampleData ? (
        <ThemedText variant="caption" tone="secondary" selectable>
          Demo policy · fictional sample wording
        </ThemedText>
      ) : null}
      <ThemedText variant="body" selectable>
        {policy.exactText}
      </ThemedText>
      {policy.sourceNote ? (
        <ThemedText variant="caption" tone="secondary" selectable>
          {policy.sourceNote}
        </ThemedText>
      ) : null}
    </View>
  );
}

export function PropertyDetailsScreen({ id }: { id: string }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeSheet, setActiveSheet] = useState<DetailsSheet>(null);
  const [hostPortraitFailed, setHostPortraitFailed] = useState(false);
  const {
    stay,
    isLoading,
    error,
    retry,
  } = useSanityStayDetails(id);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/home");
  };

  if (isLoading && !stay) {
    return (
      <DetailsStatus
        title="Loading stay"
        message="Loading this stay from Roam."
        isLoading
        onBack={goBack}
      />
    );
  }
  if (error && !stay) {
    return (
      <DetailsStatus
        title="Could not load this stay"
        message={error.message}
        onRetry={retry}
        onBack={goBack}
      />
    );
  }
  if (!stay) {
    return (
      <DetailsStatus
        title="Stay not found"
        message="This listing may no longer be available."
        onBack={goBack}
      />
    );
  }

  const cancellationPolicy = stay.policies.find(
    (policy) => policy.category === "cancellation",
  );
  const visiblePolicies =
    activeSheet === "cancellation"
      ? stay.policies.filter((policy) => policy.category === "cancellation")
      : stay.policies;
  const firstName = stay.host?.name.trim().split(/\s+/)[0] || "Host";

  const handlePhotoChange = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const width = event.nativeEvent.layoutMeasurement.width;
    if (width > 0) {
      setCurrentPhotoIndex(
        Math.round(event.nativeEvent.contentOffset.x / width),
      );
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        title: stay.title,
        message: `${stay.title} · ${stay.location}`,
      });
    } catch (shareError: unknown) {
      Alert.alert(
        "Unable to share this stay",
        shareError instanceof Error
          ? shareError.message
          : "Please try again.",
      );
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.surfaceWhite }}>
      <StatusBar style="light" />
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: spacing.xxl }}
      >
        <PhotoGallery
          stay={stay}
          topInset={insets.top}
          currentPhotoIndex={currentPhotoIndex}
          onPhotoIndexChange={handlePhotoChange}
          onBack={goBack}
          onShare={handleShare}
          isFavorite={isFavorite}
          onToggleFavorite={() => setIsFavorite((value) => !value)}
        />

        <View
          style={{
            gap: spacing.xl,
            paddingHorizontal: spacing.xxl,
            paddingTop: spacing.xxl,
          }}
        >
          {__DEV__ && stay.isSampleData ? (
            <View
              style={{
                alignSelf: "flex-start",
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.xs,
                borderRadius: radius.full,
                backgroundColor: colors.propertyPolicySurface,
              }}
            >
              <ThemedText
                variant="caption"
                style={{ color: colors.propertyPolicyAccent }}
                selectable
              >
                Demo listing · fictional sample stay
              </ThemedText>
            </View>
          ) : null}

          {error ? (
            <StayDataStatus
              title="Could not refresh this stay"
              message={error.message}
              onRetry={retry}
              compact
            />
          ) : null}

          <View style={{ gap: spacing.sm }}>
            <ThemedText variant="heading" selectable>
              {stay.title}
            </ThemedText>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                flexWrap: "wrap",
                gap: spacing.sm,
              }}
            >
              <SymbolView
                name={{
                  ios: "mappin.and.ellipse",
                  android: "location_on",
                  web: "location_on",
                }}
                tintColor={colors.textSecondary}
                size={18}
              />
              <ThemedText variant="body" tone="secondary" selectable>
                {stay.location}
              </ThemedText>
              {stay.rating !== undefined ? (
                <>
                  <SymbolView
                    name={{ ios: "star.fill", android: "star", web: "star" }}
                    tintColor={colors.primaryYellow}
                    size={16}
                  />
                  <ThemedText variant="body" selectable>
                    {stay.rating.toFixed(1)}
                    {stay.reviewCount !== undefined
                      ? ` (${stay.reviewCount})`
                      : ""}
                  </ThemedText>
                </>
              ) : null}
            </View>
          </View>

          <DetailFacts stay={stay} />

          <View style={{ gap: spacing.md }}>
            <PolicyCard
              title="Ask about this stay"
              description="Ask a question about this listing"
              accessibilityLabel="Ask a question about this stay"
              icon={{
                ios: "bubble.left.and.bubble.right.fill",
                android: "forum",
                web: "forum",
              }}
              onPress={() =>
                router.push({ pathname: "/stay/[id]/ask", params: { id } })
              }
            />
            <PolicyCard
              title="Ask about policies"
              description="Review the policies attached to this stay"
              accessibilityLabel="View this stay's policies"
              icon={{ ios: "doc.text.fill", android: "description", web: "description" }}
              onPress={() => setActiveSheet("policies")}
            />
            <PolicyCard
              title="Cancellation policy"
              description={
                cancellationPolicy?.title ?? "Not available for this stay"
              }
              accessibilityLabel="View cancellation policy"
              icon={{
                ios: "calendar.badge.clock",
                android: "event_busy",
                web: "event_busy",
              }}
              onPress={() => setActiveSheet("cancellation")}
            />
          </View>

          <PressableScale
            accessibilityLabel={
              stay.host
                ? `View host information for ${stay.host.name}`
                : "View host information"
            }
            onPress={() => setActiveSheet("host")}
            style={{
              minHeight: 88,
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.md,
              paddingVertical: spacing.sm,
              borderTopWidth: 1,
              borderBottomWidth: 1,
              borderColor: colors.borderGray,
            }}
          >
            {stay.host?.portraitUrl && !hostPortraitFailed ? (
              <Image
                source={{ uri: stay.host.portraitUrl }}
                contentFit="cover"
                accessibilityLabel={
                  stay.host.portraitAlt || `${stay.host.name} portrait`
                }
                onError={() => setHostPortraitFailed(true)}
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: radius.full,
                  backgroundColor: colors.surfaceGray,
                }}
              />
            ) : (
              <View
                style={{
                  width: 60,
                  height: 60,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: radius.full,
                  backgroundColor: colors.lavender,
                }}
              >
                <ThemedText variant="title">
                  {firstName.slice(0, 1).toUpperCase()}
                </ThemedText>
              </View>
            )}
            <View style={{ flex: 1, gap: spacing.xs }}>
              <ThemedText variant="button">
                {stay.host ? `Hosted by ${stay.host.name}` : "Host information"}
              </ThemedText>
              <ThemedText variant="caption" tone="secondary">
                {stay.host?.responseTime ?? "View available host details"}
              </ThemedText>
            </View>
            <SymbolView
              name={{
                ios: "chevron.right",
                android: "chevron_right",
                web: "chevron_right",
              }}
              tintColor={colors.textSecondary}
              size={18}
            />
          </PressableScale>
        </View>
      </ScrollView>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: spacing.md,
          paddingHorizontal: spacing.xxl,
          paddingTop: spacing.md,
          paddingBottom: insets.bottom + spacing.md,
          borderTopWidth: 1,
          borderTopColor: colors.borderGray,
          backgroundColor: colors.surfaceWhite,
        }}
      >
        <View style={{ gap: spacing.xs }}>
          <ThemedText variant="title" selectable>
            {formatNightlyPrice(stay)}
          </ThemedText>
          <ThemedText variant="caption" tone="secondary">
            per night
          </ThemedText>
        </View>
        <PressableScale
          accessibilityLabel="Book this stay"
          onPress={() => Alert.alert("Booking is coming soon.")}
          style={{
            minHeight: 52,
            flex: 1,
            maxWidth: 220,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: spacing.lg,
            borderRadius: radius.full,
            backgroundColor: colors.primaryYellow,
          }}
        >
          <ThemedText variant="button">Book this stay</ThemedText>
        </PressableScale>
      </View>

      <BottomSheet
        isPresented={activeSheet !== null}
        onDismiss={() => setActiveSheet(null)}
        snapPoints={["half", "full"]}
        contentPadding={0}
        containerColor={colors.surfaceWhite}
        shouldDismissOnBackPress
        shouldDismissOnClickOutside
      >
        <RNHostView>
          <ScrollView
            nestedScrollEnabled
            contentInsetAdjustmentBehavior="never"
            showsVerticalScrollIndicator={false}
            style={{ flex: 1 }}
            contentContainerStyle={{
              gap: spacing.lg,
              paddingHorizontal: spacing.xxl,
              paddingVertical: spacing.xxl,
              paddingBottom: insets.bottom + spacing.xxl,
            }}
          >
            {activeSheet === "host" ? (
              <View style={{ gap: spacing.md }}>
                <ThemedText variant="title">
                  {stay.host ? `About ${stay.host.name}` : "Host information"}
                </ThemedText>
                {stay.host ? (
                  <>
                    {stay.host.responseTime ? (
                      <ThemedText variant="body" selectable>
                        {stay.host.responseTime}
                      </ThemedText>
                    ) : null}
                    {stay.host.bio ? (
                      <ThemedText variant="body" selectable>
                        {stay.host.bio}
                      </ThemedText>
                    ) : null}
                    {stay.host.languages.length > 0 ? (
                      <View style={{ gap: spacing.xs }}>
                        <ThemedText variant="button">Languages</ThemedText>
                        <ThemedText variant="body" selectable>
                          {stay.host.languages.join(", ")}
                        </ThemedText>
                      </View>
                    ) : null}
                    {!stay.host.responseTime &&
                    !stay.host.bio &&
                    stay.host.languages.length === 0 ? (
                      <ThemedText variant="body" tone="secondary">
                        No additional host details are available for this stay.
                      </ThemedText>
                    ) : null}
                  </>
                ) : (
                  <ThemedText variant="body" tone="secondary">
                    Host details are not available for this stay.
                  </ThemedText>
                )}
              </View>
            ) : (
              <View style={{ gap: spacing.lg }}>
                <ThemedText variant="title">
                  {activeSheet === "cancellation"
                    ? "Cancellation policy"
                    : "Policies for this stay"}
                </ThemedText>
                {visiblePolicies.length > 0 ? (
                  visiblePolicies.map((policy) => (
                    <View
                      key={policy.id}
                      style={{
                        gap: spacing.md,
                        padding: spacing.lg,
                        borderRadius: radius.lg,
                        backgroundColor: colors.propertyPolicySurface,
                      }}
                    >
                      <PolicyText policy={policy} />
                    </View>
                  ))
                ) : (
                  <ThemedText variant="body" tone="secondary" selectable>
                    {activeSheet === "cancellation"
                      ? "A cancellation policy is not available for this stay."
                      : "No policies are available for this stay."}
                  </ThemedText>
                )}
              </View>
            )}
          </ScrollView>
        </RNHostView>
      </BottomSheet>
    </View>
  );
}

export function PropertyDetailsRoute() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const id = Array.isArray(params.id) ? params.id[0] ?? "" : params.id ?? "";

  return <PropertyDetailsScreen key={id} id={id} />;
}
