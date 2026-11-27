import { forwardRef, type ElementRef } from "react";
import {
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { SymbolView } from "expo-symbols";

import { PressableScale } from "@/components/pressable-scale";
import { colors, radius, spacing } from "@/theme";

type StaySearchBarProps = {
  onSubmit: () => void;
  value: string;
} & Pick<TextInputProps, "onChangeText" | "placeholder">;

export type StaySearchInputRef = ElementRef<typeof TextInput>;

export const StaySearchBar = forwardRef<
  StaySearchInputRef,
  StaySearchBarProps
>(
  function StaySearchBar({ onChangeText, onSubmit, placeholder, value }, ref) {
    return (
      <View
        style={{
          minHeight: 58,
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.sm,
          padding: spacing.xs,
          paddingLeft: spacing.md,
          borderRadius: radius.full,
          backgroundColor: colors.lavender,
        }}
      >
        <SymbolView
          name={{ ios: "sparkles", android: "auto_awesome", web: "auto_awesome" }}
          tintColor={colors.textPrimary}
          size={22}
        />
        <TextInput
          ref={ref}
          accessibilityLabel="Describe your stay"
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          placeholder={placeholder}
          placeholderTextColor={colors.textPrimary}
          returnKeyType="search"
          autoCapitalize="sentences"
          autoCorrect
          style={{
            flex: 1,
            minHeight: 44,
            paddingVertical: 0,
            color: colors.textPrimary,
            fontFamily: "Outfit_500Medium",
            fontSize: 16,
          }}
        />
        <PressableScale
          accessibilityLabel="Search stays"
          onPress={onSubmit}
          style={{
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: radius.full,
            backgroundColor: colors.surfaceWhite,
          }}
        >
          <SymbolView
            name={{ ios: "arrow.up.right", android: "north_east", web: "north_east" }}
            tintColor={colors.textPrimary}
            size={24}
          />
        </PressableScale>
      </View>
    );
  },
);
