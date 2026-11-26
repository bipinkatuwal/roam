import { AuthHeader } from "@/components/auth/auth-header";
import { getClerkErrorMessage } from "@/components/auth/clerk-error-message";
import { Button, Text } from "@/components/ui";
import { useSignIn, useSignUp } from "@clerk/expo";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";

export default function VerifyScreen() {
  const router = useRouter();
  const { signIn, fetchStatus: signInFetchStatus } = useSignIn();
  const { signUp, fetchStatus: signUpFetchStatus } = useSignUp();
  const inputRef = useRef<React.ElementRef<typeof TextInput>>(null);
  const { email, flow } = useLocalSearchParams<{
    email?: string;
    flow?: string;
  }>();
  const signInFlow = flow === "sign-in";
  const isFetching =
    signInFetchStatus === "fetching" || signUpFetchStatus === "fetching";
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [resent, setResent] = useState(false);
  const updateCode = (value: string) => {
    const code = value.replace(/\D/g, "").slice(0, 6);
    setDigits(Array.from({ length: 6 }, (_, index) => code[index] || ""));
    setError("");
    setResent(false);
  };

  const verify = async () => {
    if (digits.some((digit) => digit === "")) {
      setError("Enter the full 6-digit code");
      return;
    }
    setError("");

    try {
      if (signInFlow) {
        const { error: clerkError } = await signIn.emailCode.verifyCode({
          code: digits.join(""),
        });

        if (clerkError) {
          setError(
            getClerkErrorMessage(
              clerkError,
              "That verification code is invalid.",
            ),
          );
          return;
        }

        if (signIn.status !== "complete") {
          setError(
            "Sign in could not be completed. Request a new code and try again.",
          );
          return;
        }

        await signIn.finalize();
      } else {
        const { error: clerkError } =
          await signUp.verifications.verifyEmailCode({
            code: digits.join(""),
          });

        if (clerkError) {
          setError(
            getClerkErrorMessage(
              clerkError,
              "That verification code is invalid.",
            ),
          );
          return;
        }

        if (signUp.status !== "complete") {
          setError(
            "Account verification could not be completed. Check your details and try again.",
          );
          return;
        }

        await signUp.finalize();
      }

      router.replace("/account");
    } catch (verificationError) {
      setError(
        getClerkErrorMessage(
          verificationError,
          "Unable to verify this code. Please try again.",
        ),
      );
    }
  };

  const resendCode = async () => {
    setError("");
    setResent(false);

    try {
      const { error: resendError } = signInFlow
        ? await signIn.emailCode.sendCode()
        : await signUp.verifications.sendEmailCode();

      if (resendError) {
        setError(
          getClerkErrorMessage(resendError, "Unable to resend the code."),
        );
        return;
      }

      setResent(true);
    } catch (resendError) {
      setError(getClerkErrorMessage(resendError, "Unable to resend the code."));
    }
  };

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
          {signInFlow ? "Check" : "Verify"}{"\n"}your email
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
          title={signInFlow ? "Sign in" : "Verify email"}
          trailingIcon="arrowRight"
          loading={isFetching}
          onPress={verify}
        />
      </View>

      <View className="mt-6 flex-row items-center justify-center">
        <Text tone="muted" variant="buttonSecondary">
          Didn&apos;t receive it?{" "}
        </Text>
        <Pressable
          accessibilityRole="button"
          disabled={isFetching}
          onPress={resendCode}
        >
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
