import { AuthField } from "@/components/auth/auth-field";
import { AuthHeader } from "@/components/auth/auth-header";
import { getClerkErrorMessage } from "@/components/auth/clerk-error-message";
import { GoogleMark } from "@/components/onboarding/google-mark";
import { Button, Text } from "@/components/ui";
import { useAuth, useSignIn, useSSO } from "@clerk/expo";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

export default function SignInScreen() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  const { signIn, fetchStatus } = useSignIn();
  const { startSSOFlow } = useSSO();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [error, setError] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);

  const submit = async () => {
    const normalizedEmail = email.trim();
    setEmailError("");
    setError("");

    if (!normalizedEmail.includes("@") || !normalizedEmail.includes(".")) {
      setEmailError("Enter a valid email");
      return;
    }

    try {
      const { error: clerkError } = await signIn.emailCode.sendCode({
        emailAddress: normalizedEmail,
      });

      if (clerkError) {
        setError(
          getClerkErrorMessage(clerkError, "Unable to send a sign-in code."),
        );
        return;
      }

      router.push({
        pathname: "/verify",
        params: { email: normalizedEmail, flow: "sign-in" },
      });
    } catch (requestError) {
      setError(
        getClerkErrorMessage(requestError, "Unable to send a sign-in code."),
      );
    }
  };

  const signInWithGoogle = async () => {
    setError("");
    setGoogleLoading(true);

    try {
      const { createdSessionId, setActive } = await startSSOFlow({
        strategy: "oauth_google",
      });

      if (!createdSessionId) return;
      if (!setActive) {
        setError("Google sign-in could not create an active session.");
        return;
      }

      await setActive({ session: createdSessionId });
      router.replace("/account");
    } catch (ssoError) {
      setError(getClerkErrorMessage(ssoError, "Google sign-in failed."));
    } finally {
      setGoogleLoading(false);
    }
  };

  if (!isLoaded) return null;
  if (isSignedIn) return null;

  return (
    <ScrollView
      className="flex-1 bg-white"
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingBottom: 24,
      }}
      keyboardShouldPersistTaps="handled"
    >
      <AuthHeader />

      <View className="mt-12">
        <Text
          variant="hero"
          style={{ fontSize: 48, lineHeight: 50, letterSpacing: -1.5 }}
        >
          Welcome{"\n"}back
        </Text>
        <Text tone="muted" variant="lead" className="mt-3">
          Sign in to continue planning your{"\n"}
          next unforgettable stay.
        </Text>
        <Text tone="muted" variant="buttonSecondary" className="mt-3">
          We&apos;ll email you a one-time sign-in code.
        </Text>
      </View>

      <View className="mt-10">
        <AuthField
          label="Email address"
          icon="mail"
          placeholder="you@example.com"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            setEmailError("");
            setError("");
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          error={emailError}
        />
      </View>

      {error ? (
        <Text
          variant="buttonSecondary"
          className="mt-3"
          style={{ color: "#EF4444" }}
        >
          {error}
        </Text>
      ) : null}

      <View className="mt-6 gap-3">
        <Button
          title="Send sign-in code"
          trailingIcon="arrowRight"
          loading={fetchStatus === "fetching"}
          onPress={submit}
        />

        <View className="h-8 flex-row items-center">
          <View className="h-px flex-1 bg-border-gray" />
          <Text tone="muted" variant="buttonSecondary" className="px-4">
            or
          </Text>
          <View className="h-px flex-1 bg-border-gray" />
        </View>

        <Button
          title="Continue with Google"
          variant="secondary"
          icon={<GoogleMark />}
          loading={googleLoading}
          disabled={fetchStatus === "fetching"}
          onPress={signInWithGoogle}
        />
      </View>

      <View className="mt-5 flex-row items-center justify-center">
        <Text tone="muted" variant="buttonSecondary">
          New to roam?{" "}
        </Text>
        <Pressable
          accessibilityRole="link"
          onPress={() => router.replace("/sign-up")}
        >
          <Text
            variant="buttonSecondary"
            style={{ textDecorationLine: "underline" }}
          >
            Create account
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
