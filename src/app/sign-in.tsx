import { AuthField } from "@/components/auth/auth-field";
import { AuthHeader } from "@/components/auth/auth-header";
import { AuthSuccess } from "@/components/auth/auth-success";
import { GoogleMark } from "@/components/onboarding/google-mark";
import { Button, Text } from "@/components/ui";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

export default function SignInScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );
  const [success, setSuccess] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  const submit = () => {
    const nextErrors: typeof errors = {};
    if (!email.includes("@") || !email.includes("."))
      nextErrors.email = "Enter a valid email";
    if (!password) nextErrors.password = "Enter your password";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) setSuccess(true);
  };

  if (success) {
    return (
      <View
        className="flex-1 bg-white"
        style={{ paddingHorizontal: 24, paddingBottom: 24 }}
      >
        <AuthHeader />
        <View className="flex-1 justify-center px-6 pb-16">
          <AuthSuccess
            title="Welcome back"
            message="You are signed in."
            onBack={() => router.replace("/")}
          />
        </View>
      </View>
    );
  }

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
      </View>

      <View className="mt-10 gap-3">
        <AuthField
          label="Email address"
          icon="mail"
          placeholder="you@example.com"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            setErrors((current) => ({ ...current, email: undefined }));
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          error={errors.email}
        />
        <AuthField
          label="Password"
          icon="lock"
          placeholder="Enter your password"
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            setErrors((current) => ({ ...current, password: undefined }));
          }}
          password
          autoCapitalize="none"
          autoComplete="password"
          error={errors.password}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        className="mt-4 self-end"
        onPress={() => setForgotSent(true)}
      >
        <Text
          variant="buttonSecondary"
          style={{ textDecorationLine: "underline" }}
        >
          Forgot password?
        </Text>
      </Pressable>

      {forgotSent ? (
        <Text
          tone="muted"
          variant="buttonSecondary"
          className="mt-2 text-right"
        >
          Password reset link requested.
        </Text>
      ) : null}

      <View className="mt-6 gap-3">
        <Button title="Sign in" trailingIcon="arrowRight" onPress={submit} />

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
          onPress={() => setSuccess(true)}
        />
        <Button
          title="Continue with Apple"
          variant="secondary"
          icon={
            <SymbolView
              name={{
                ios: "apple.logo",
                android: "person",
                web: "person",
              }}
              tintColor="#0B091A"
              size={23}
            />
          }
          onPress={() => setSuccess(true)}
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
