import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GoogleMark } from "@/components/onboarding/google-mark";
import { Button, Text } from "@/components/ui";

export function AuthEntry({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [googleRequested, setGoogleRequested] = useState(false);
  const signUp = mode === "sign-up";

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#FFFFFF" }}
      contentContainerStyle={{
        flexGrow: 1,
        paddingTop: insets.top + 16,
        paddingBottom: Math.max(insets.bottom, 16),
        paddingHorizontal: 24,
      }}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={() => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace("/");
          }
        }}
        className="h-11 w-11 items-center justify-center rounded-full bg-surface-gray active:opacity-70"
      >
        <SymbolView
          name={{
            ios: "chevron.left",
            android: "arrow_back",
            web: "arrow_back",
          }}
          tintColor="#0B091A"
          size={20}
        />
      </Pressable>

      <View className="mt-6 gap-2">
        <Text variant="hero">
          {signUp ? "Create your account" : "Welcome back"}
        </Text>
        <Text variant="lead" tone="muted" className="leading-6">
          Sign in or create an account to save stays and plan trips.
        </Text>
      </View>

      <View className="mt-6 rounded-full bg-surface-gray p-1">
        <View className="h-10 flex-row">
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: signUp }}
            onPress={() => router.replace("/sign-up")}
            className={`flex-1 items-center justify-center rounded-full ${
              signUp ? "bg-text-primary" : ""
            }`}
          >
            <Text
              variant="buttonSecondary"
              style={{ color: signUp ? "#FFFFFF" : "#687290" }}
            >
              Create account
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: !signUp }}
            onPress={() => router.replace("/sign-in")}
            className={`flex-1 items-center justify-center rounded-full ${
              signUp ? "" : "bg-text-primary"
            }`}
          >
            <Text
              variant="buttonSecondary"
              style={{ color: signUp ? "#687290" : "#FFFFFF" }}
            >
              Sign in
            </Text>
          </Pressable>
        </View>
      </View>

      <Text variant="buttonSecondary" className="mt-6 mb-2">
        Email
      </Text>
      <TextInput
        value={email}
        onChangeText={(value) => {
          setEmail(value);
          setSubmitted(false);
        }}
        placeholder="you@example.com"
        placeholderTextColor="#9BA4B8"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        accessibilityLabel="Email"
        className={`h-14 rounded-2xl border px-4 font-[Outfit_400Regular] text-base text-text-primary ${
          submitted && email.trim().length === 0
            ? "border-error"
            : "border-border-gray"
        }`}
      />

      {submitted && email.trim().length === 0 ? (
        <Text className="mt-1 text-[13px] text-error">
          Enter your email to continue.
        </Text>
      ) : null}

      <View className="mt-4 gap-3">
        <Button
          title="Continue"
          onPress={() => setSubmitted(true)}
        />
        <Button
          title="Continue with Google"
          variant="secondary"
          icon={<GoogleMark />}
          onPress={() => setGoogleRequested(true)}
        />
      </View>

      <Text
        tone="muted"
        variant="buttonSecondary"
        className="mt-auto pt-6 text-center text-[13px]"
      >
        {googleRequested
          ? "Google authentication setup is pending."
          : "Authentication setup is pending. No account will be created yet."}
      </Text>
    </ScrollView>
  );
}
