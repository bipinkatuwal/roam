import {
  GlassView as RNGlassView,
  isLiquidGlassAvailable,
} from "expo-glass-effect";
import { Image as RNImage } from "expo-image";
import { Redirect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Wordmark } from "@/components/brand/wordmark";
import { GoogleMark } from "@/components/onboarding/google-mark";
import { LocationPill } from "@/components/onboarding/location-pill";
import { PageDots } from "@/components/onboarding/page-dots";
import { SheetCurve } from "@/components/onboarding/sheet-curve";
import { slides } from "@/components/onboarding/slides";
import { Button, Text } from "@/components/ui";
import { motion } from "@/theme";
import { useAuth } from "@clerk/expo";

export default function Onboarding() {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const [sheetHeight, setSheetHeight] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(390);
  const [viewportHeight, setViewportHeight] = useState(800);
  const slide = slides[index];
  const glassAvailable = isLiquidGlassAvailable();

  const onPageChange = (event: NativeSyntheticEvent<NativeScrollEvent>) =>
    setIndex(
      Math.max(
        0,
        Math.min(
          slides.length - 1,
          Math.round(event.nativeEvent.contentOffset.x / viewportWidth),
        ),
      ),
    );

  if (!isLoaded) return null;
  if (isSignedIn) return <Redirect href="/account" />;

  return (
    <View
      onLayout={(event) => {
        setViewportWidth(event.nativeEvent.layout.width);
        setViewportHeight(event.nativeEvent.layout.height);
      }}
      className="flex-1 bg-white"
    >
      <StatusBar style="dark" />

      <ScrollView
        horizontal
        pagingEnabled
        contentInsetAdjustmentBehavior="never"
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onPageChange}
        bounces={false}
      >
        {slides.map((item) => (
          <View
            key={item.id}
            style={{ width: viewportWidth, height: viewportHeight }}
          >
            <RNImage
              source={item.image}
              contentFit="cover"
              contentPosition={item.imagePosition}
              transition={motion.base}
              accessibilityIgnoresInvertColors
              accessibilityLabel={`${item.location} travel destination`}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
              }}
            />
            {sheetHeight > 0 ? (
              <LocationPill
                label={item.location}
                style={{
                  position: "absolute",
                  left: 24,
                  bottom: sheetHeight + 20,
                }}
              />
            ) : null}
          </View>
        ))}
      </ScrollView>

      <View
        pointerEvents="box-none"
        className="absolute inset-x-0 flex-row items-center justify-between px-6"
        style={{ top: insets.top }}
      >
        <Wordmark />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Skip onboarding"
          onPress={() => router.push("/sign-in")}
          className="active:opacity-70"
        >
          {glassAvailable ? (
            <RNGlassView
              isInteractive
              style={{
                height: 44,
                borderRadius: 999,
                justifyContent: "center",
                paddingHorizontal: 16,
              }}
            >
              <Text variant="buttonSecondary" style={{ color: "white" }}>
                Skip
              </Text>
            </RNGlassView>
          ) : (
            <View className="h-11 justify-center rounded-full bg-white/95 px-4">
              <Text variant="buttonSecondary">Skip</Text>
            </View>
          )}
        </Pressable>
      </View>

      <View
        className="absolute inset-x-0 bottom-0"
        onLayout={(event) => setSheetHeight(event.nativeEvent.layout.height)}
      >
        <SheetCurve className="absolute -top-2" />
        <View className="absolute inset-x-0 top-16 bottom-0 bg-roam-surface-white" />
        <View className="px-6 pt-7 pb-6">
          <View className="px-1.5">
            <PageDots count={slides.length} index={index} />
          </View>

          <Animated.View
            key={slide.id}
            entering={FadeIn.duration(motion.base)}
            className="px-1.5"
          >
            <Text variant="hero" className="mt-6">
              {slide.title}
            </Text>
            <Text variant="lead" tone="muted" className="mt-3">
              {slide.body}
            </Text>
          </Animated.View>

          <View className="mt-4 gap-3">
            <Button
              title="Get started"
              trailingIcon="arrowRight"
              onPress={() => router.push("/sign-up")}
            />
            <Button
              title="Continue with Google"
              variant="secondary"
              icon={<GoogleMark />}
              onPress={() => router.push("/sign-in")}
            />
          </View>
        </View>
      </View>
    </View>
  );
}
