import { AuthHeader } from "@/components/auth/auth-header";
import { AuthSuccess } from "@/components/auth/auth-success";
import { Button, Text } from "@/components/ui";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";

export default function VerifyScreen() {
  const router = useRouter();
  const inputRef = useRef<React.ElementRef<typeof TextInput>>(null);
  const { email } = useLocalSearchParams<{ email?: string }>();
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [resent, setResent] = useState(false);
  const [success, setSuccess] = useState(false);
  const updateCode = (value: string) => {
    const code = value.replace(/\D/g, "").slice(0, 6);
    setDigits(Array.from({ length: 6 }, (_, index) => code[index] || ""));
    setError("");
  };

  const verify = () => {
    if (digits.some((digit) => digit === "")) {
      setError("Enter the full 6-digit code");
      return;
    }
    setSuccess(true);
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
            title="Email verified"
            message="Your account is ready to use."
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
          Verify{"\n"}your email
        </Text>
        <Text tone="muted" variant="lead" className="mt-3">
          Enter the 6-digit code sent to{" "}
          <Text variant="buttonSecondary">{email || "your email"}</Text>
        </Text>
      </View>

      <View className="mt-10">
        <Pressable
          onPress={() => inputRef.current?.focus()}
          className="flex-row justify-between gap-2"
          accessibilityRole="button"
          accessibilityLabel="Enter verification code"
        >
          {digits.map((digit, index) => (
            <View
              key={index}
              className="h-[68px] flex-1 items-center justify-center rounded-2xl"
              style={{
                borderWidth: 1,
                borderColor: error ? "#EF4444" : digit ? "#CBBFFF" : "#F2F3F7",
              }}
            >
              <Text variant="hero" style={{ fontSize: 28, lineHeight: 32 }}>
                {digit}
              </Text>
            </View>
          ))}
        </Pressable>

        <TextInput
          ref={inputRef}
          value={digits.join("")}
          onChangeText={updateCode}
          keyboardType="number-pad"
          maxLength={6}
          accessibilityLabel="6-digit verification code"
          autoFocus
          style={{
            position: "absolute",
            width: 1,
            height: 1,
            opacity: 0,
          }}
        />
      </View>

      {error ? (
        <Text
          variant="buttonSecondary"
          style={{ color: "#EF4444", marginTop: 10, textAlign: "center" }}
        >
          {error}
        </Text>
      ) : null}

      <View className="mt-8">
        <Button
          title="Verify email"
          trailingIcon="arrowRight"
          onPress={verify}
        />
      </View>

      <View className="mt-6 flex-row items-center justify-center">
        <Text tone="muted" variant="buttonSecondary">
          Didn&apos;t receive it?{" "}
        </Text>
        <Pressable accessibilityRole="button" onPress={() => setResent(true)}>
          <Text
            variant="buttonSecondary"
            style={{ textDecorationLine: "underline" }}
          >
            Resend
          </Text>
        </Pressable>
      </View>

      {resent ? (
        <Text
          tone="muted"
          variant="buttonSecondary"
          className="mt-3 text-center"
        >
          A new code has been sent.
        </Text>
      ) : null}
    </ScrollView>
  );
}
