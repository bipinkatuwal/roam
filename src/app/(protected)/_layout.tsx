import { useAuth } from "@clerk/expo";
import { Redirect } from "expo-router";
import { Stack } from "expo-router/stack";

export default function ProtectedLayout() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) return null;
  if (!isSignedIn) return <Redirect href="/sign-in" />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="stay/[id]" />
    </Stack>
  );
}
