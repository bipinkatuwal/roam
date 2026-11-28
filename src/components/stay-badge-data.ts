import type { ComponentProps } from "react";
import { SymbolView } from "expo-symbols";

import type { Stay, StayAmenity } from "@/data/sanity-stays";

export type StayBadgeIcon = NonNullable<ComponentProps<typeof SymbolView>["name"]>;

export type StayBadge = {
  label: string;
  icon: StayBadgeIcon;
};

export const stayAmenityBadges: Partial<Record<StayAmenity, StayBadge>> = {
  hotTub: {
    label: "Hot tub",
    icon: { ios: "bathtub.fill", android: "hot_tub", web: "hot_tub" },
  },
  firePit: {
    label: "Fire pit",
    icon: {
      ios: "flame.fill",
      android: "local_fire_department",
      web: "local_fire_department",
    },
  },
  fireplace: {
    label: "Fireplace",
    icon: {
      ios: "flame.fill",
      android: "local_fire_department",
      web: "local_fire_department",
    },
  },
  beachAccess: {
    label: "Beach access",
    icon: {
      ios: "beach.umbrella.fill",
      android: "beach_access",
      web: "beach_access",
    },
  },
  oceanView: {
    label: "Ocean view",
    icon: { ios: "water.waves", android: "landscape", web: "landscape" },
  },
  mountainView: {
    label: "Mountain view",
    icon: { ios: "mountain.2.fill", android: "landscape", web: "landscape" },
  },
  pool: {
    label: "Pool",
    icon: { ios: "figure.pool.swim", android: "pool", web: "pool" },
  },
  sauna: {
    label: "Sauna",
    icon: { ios: "humidity.fill", android: "sauna", web: "sauna" },
  },
  coffeeMaker: {
    label: "Coffee maker",
    icon: { ios: "cup.and.saucer.fill", android: "coffee", web: "coffee" },
  },
  freeParking: {
    label: "Free parking",
    icon: {
      ios: "parkingsign.circle.fill",
      android: "local_parking",
      web: "local_parking",
    },
  },
  airConditioning: {
    label: "Air conditioning",
    icon: { ios: "snowflake", android: "ac_unit", web: "ac_unit" },
  },
  washerDryer: {
    label: "Washer & dryer",
    icon: {
      ios: "washer.fill",
      android: "local_laundry_service",
      web: "local_laundry_service",
    },
  },
  wifi: {
    label: "Wi-Fi",
    icon: { ios: "wifi", android: "wifi", web: "wifi" },
  },
  workspace: {
    label: "Workspace",
    icon: { ios: "desktopcomputer", android: "computer", web: "computer" },
  },
  kitchen: {
    label: "Kitchen",
    icon: { ios: "fork.knife", android: "restaurant", web: "restaurant" },
  },
  outdoorShower: {
    label: "Outdoor shower",
    icon: { ios: "shower.fill", android: "shower", web: "shower" },
  },
};

export const stayPetPolicyBadges: Record<
  NonNullable<Stay["petPolicy"]>,
  StayBadge
> = {
  allowed: {
    label: "Pet Friendly",
    icon: { ios: "pawprint.fill", android: "pets", web: "pets" },
  },
  notAllowed: {
    label: "No pets",
    icon: { ios: "pawprint", android: "pets", web: "pets" },
  },
  serviceAnimalsOnly: {
    label: "Service animals",
    icon: { ios: "pawprint.fill", android: "pets", web: "pets" },
  },
  askHost: {
    label: "Ask about pets",
    icon: { ios: "pawprint", android: "pets", web: "pets" },
  },
};
