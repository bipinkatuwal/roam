import { AuthField } from "@/components/auth/auth-field";
import { AuthHeader } from "@/components/auth/auth-header";
import { AuthSuccess } from "@/components/auth/auth-success";
import { GoogleMark } from "@/components/onboarding/google-mark";
import { Button, Text } from "@/components/ui";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

export default function SignUpScreen() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});
  const [success, setSuccess] = useState(false);

  const submit = () => {
    const nextErrors: typeof errors = {};
    if (!name.trim()) nextErrors.name = "Enter your full name";
    if (!email.includes("@") || !email.includes("."))
      nextErrors.email = "Enter a valid email";
    if (password.length < 8) nextErrors.password = "Use at least 8 characters";
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      router.push({
        pathname: "/verify",
        params: { email },
      });
    }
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
            title="Account created"
            message="Your Roam account is ready."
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
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          error={errors.email}
        />
        <AuthField
          label="Password"
          icon="lock"
          placeholder="At least 8 characters"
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

      <View className="mt-7 gap-3">
        <Button
          title="Create account"
          trailingIcon="arrowRight"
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
    </ScrollView>
  );
}
