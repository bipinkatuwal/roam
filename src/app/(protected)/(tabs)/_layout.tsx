import { NativeTabs } from "expo-router/native-tabs";

import { colors } from "@/theme";

export default function TabLayout() {
  return (
    <NativeTabs
      tintColor={colors.textPrimary}
      backgroundColor={colors.glass}
      blurEffect="systemMaterialLight"
      minimizeBehavior="never"
    >
      <NativeTabs.Trigger name="home" indicatorColor={colors.primaryYellow}>
        <NativeTabs.Trigger.Icon
          sf={{ default: "house", selected: "house.fill" }}
          md="home"
        />
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name="search"
        indicatorColor={colors.primaryYellow}
      >
        <NativeTabs.Trigger.Icon sf="magnifyingglass" md="search" />
        <NativeTabs.Trigger.Label>Search</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name="trips"
        indicatorColor={colors.primaryYellow}
      >
        <NativeTabs.Trigger.Icon
          sf={{ default: "calendar", selected: "calendar" }}
          md="calendar_month"
        />
        <NativeTabs.Trigger.Label>Trips</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name="account"
        indicatorColor={colors.primaryYellow}
      >
        <NativeTabs.Trigger.Icon sf="person.crop.circle" md="account_circle" />
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
