import { AuthField } from "@/components/auth/auth-field";
import { AuthHeader } from "@/components/auth/auth-header";
import { getClerkErrorMessage } from "@/components/auth/clerk-error-message";
import { GoogleMark } from "@/components/onboarding/google-mark";
import { Button, Text } from "@/components/ui";
import { useAuth, useSignUp, useSSO } from "@clerk/expo";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

export default function SignUpScreen() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  const { signUp, fetchStatus } = useSignUp();
  const { startSSOFlow } = useSSO();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});
  const [error, setError] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);

  const submit = async () => {
    const nextErrors: typeof errors = {};
    if (!name.trim()) nextErrors.name = "Enter your full name";
    if (!email.includes("@") || !email.includes("."))
      nextErrors.email = "Enter a valid email";
    if (password.length < 15)
      nextErrors.password = "Use at least 15 characters";
    setErrors(nextErrors);
    setError("");

    if (Object.keys(nextErrors).length === 0) {
      const nameParts = name.trim().split(/\s+/);
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(" ");
      const normalizedEmail = email.trim();

      try {
        const { error: clerkError } = await signUp.create({
          emailAddress: normalizedEmail,
          password,
          firstName,
          ...(lastName ? { lastName } : {}),
        });

        if (clerkError) {
          setError(
            getClerkErrorMessage(clerkError, "Unable to create your account."),
          );
          return;
        }

        const { error: verificationError } =
          await signUp.verifications.sendEmailCode();

        if (verificationError) {
          setError(
            getClerkErrorMessage(
              verificationError,
              "Unable to send a verification code.",
            ),
          );
          return;
        }

      router.push({
        pathname: "/verify",
          params: { email: normalizedEmail, flow: "sign-up" },
      });
      } catch (requestError) {
        setError(
          getClerkErrorMessage(
            requestError,
            "Unable to create your account.",
          ),
        );
      }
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

      <View className="mt-9">
        <Text
          variant="hero"
          style={{ fontSize: 48, lineHeight: 50, letterSpacing: -1.5 }}
        >
          Create{"\n"}your account
        </Text>
        <Text
          tone="muted"
          variant="lead"
          className="mt-3"
          style={{ lineHeight: 28 }}
        >
          Join roam to save your stays, get{"\n"}
          personalized recommendations and{"\n"}
          access them across all your devices.
        </Text>
      </View>

      <View className="mt-8 gap-3">
        <AuthField
          label="Full name"
          icon="person"
          placeholder="e.g. Adrian Hajdin"
          value={name}
          onChangeText={(value) => {
            setName(value);
            setErrors((current) => ({ ...current, name: undefined }));
            setError("");
          }}
          autoCapitalize="words"
          autoComplete="name"
          error={errors.name}
        />
        <AuthField
          label="Email address"
          icon="mail"
          placeholder="you@example.com"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            setErrors((current) => ({ ...current, email: undefined }));
            setError("");
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          error={errors.email}
        />
        <AuthField
          label="Password"
          icon="lock"
          placeholder="At least 15 characters"
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            setErrors((current) => ({ ...current, password: undefined }));
            setError("");
          }}
          password
          autoCapitalize="none"
          autoComplete="password"
          error={errors.password}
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

      <View className="mt-7 gap-3">
        <Button
          title="Create account"
          trailingIcon="arrowRight"
          loading={fetchStatus === "fetching"}
          onPress={submit}
        />

        <View className="h-8 flex-row items-center">
          <View className="h-px flex-1 bg-roam-border-gray" />
          <Text tone="muted" variant="buttonSecondary" className="px-4">
            or
          </Text>
          <View className="h-px flex-1 bg-roam-border-gray" />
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
          Already have an account?{" "}
        </Text>
        <Pressable
          accessibilityRole="link"
          onPress={() => router.replace("/sign-in")}
        >
          <Text
            variant="buttonSecondary"
            style={{ textDecorationLine: "underline" }}
          >
            Sign in
          </Text>
        </Pressable>
      </View>

      <View nativeID="clerk-captcha" />
    </ScrollView>
  );
}
