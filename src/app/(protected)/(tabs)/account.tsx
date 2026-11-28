import { useClerk, useUser } from "@clerk/expo";
import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Wordmark } from "@/components/brand/wordmark";
import { getClerkErrorMessage } from "@/components/auth/clerk-error-message";
import { Button, Text } from "@/components/ui";

export default function AccountScreen() {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [error, setError] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setError("");
    setSigningOut(true);

    try {
      await signOut();
      router.replace("/");
    } catch (signOutError) {
      setError(
        getClerkErrorMessage(signOutError, "Unable to sign out. Try again."),
      );
    } finally {
      setSigningOut(false);
    }
  };

  if (!isLoaded || !user) return null;

  const name =
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.primaryEmailAddress?.emailAddress ||
    "Roam guest";

  return (
    <View
      className="flex-1 bg-white px-6"
      style={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }}
    >
      <Wordmark />
      <View className="mt-12">
        <Text variant="hero">Your account</Text>
        <Text tone="muted" variant="lead" className="mt-3">
          Signed in as {name}
        </Text>
        {user.primaryEmailAddress?.emailAddress ? (
          <Text tone="muted" variant="buttonSecondary" className="mt-2">
            {user.primaryEmailAddress.emailAddress}
          </Text>
        ) : null}
      </View>

      <View className="mt-8">
        <Button
          title="Sign out"
          variant="secondary"
          loading={signingOut}
          onPress={handleSignOut}
        />
        {error ? (
          <Text
            variant="buttonSecondary"
            className="mt-3 text-center"
            style={{ color: "#EF4444" }}
          >
            {error}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
