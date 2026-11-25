import { useState } from "react";
import {
  Pressable,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { SymbolView } from "expo-symbols";
import { Text } from "@/components/ui";

type AuthFieldProps = TextInputProps & {
  label: string;
  icon: "person" | "mail" | "lock";
  error?: string;
  password?: boolean;
};

export function AuthField({
  label,
  icon,
  error,
  password,
  value,
  onChangeText,
  ...props
}: AuthFieldProps) {
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);

  const iconName =
    icon === "person"
      ? { ios: "person" as const, android: "person" as const, web: "person" as const }
      : icon === "mail"
        ? { ios: "envelope" as const, android: "mail" as const, web: "mail" as const }
        : { ios: "lock" as const, android: "lock" as const, web: "lock" as const };

  return (
    <View
      className="h-[78px] rounded-2xl px-4"
      style={{
        borderWidth: 1,
        borderColor: error ? "#EF4444" : focused ? "#CBBFFF" : "#F2F3F7",
        backgroundColor: "#FFFFFF",
      }}
    >
      <View className="h-full flex-row items-center gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-full bg-surface-gray">
          <SymbolView
            name={iconName}
            tintColor="#0B091A"
            size={22}
          />
        </View>

        <View className="flex-1">
          <Text variant="buttonSecondary" style={{ fontSize: 17 }}>
            {label}
          </Text>
          <TextInput
            {...props}
            value={value}
            onChangeText={onChangeText}
            onFocus={(event) => {
              setFocused(true);
              props.onFocus?.(event);
            }}
            onBlur={(event) => {
              setFocused(false);
              props.onBlur?.(event);
            }}
            secureTextEntry={password ? !visible : false}
            placeholderTextColor="#9BA4B8"
            className="mt-0.5 h-8 font-[Outfit_400Regular] text-[16px] text-text-primary"
            style={{ paddingVertical: 0 }}
          />
          {error ? (
            <Text
              variant="buttonSecondary"
              style={{ color: "#EF4444", fontSize: 12, marginTop: 2 }}
            >
              {error}
            </Text>
          ) : null}
        </View>

        {password ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? "Hide password" : "Show password"}
            onPress={() => setVisible((current) => !current)}
            className="h-11 w-11 items-center justify-center"
          >
            <SymbolView
              name={{
                ios: visible ? "eye" : "eye.slash",
                android: visible ? "visibility" : "visibility_off",
                web: visible ? "visibility" : "visibility_off",
              }}
              tintColor="#0B091A"
              size={21}
            />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
