import type { ImageContentPosition } from "expo-image";

export type OnboardingSlide = {
  id: string;
  image: number;
  imagePosition?: ImageContentPosition;
  location: string;
  title: string;
  body: string;
};

export const slides: OnboardingSlide[] = [
  {
    id: "mountain-cabin",
    image: require("../../../assets/images/onboarding-mountain.jpg"),
    imagePosition: "center",
    location: "Whistler, BC",
    title: "Find a stay that\nfits your story",
    body:
      "From mountain cabins to oceanfront villas, roam helps you find unforgettable stays for every kind of trip.",
  },
  {
    id: "coastal-home",
    image: require("../../../assets/images/onboarding-coast.jpg"),
    imagePosition: "center",
    location: "Malibu, CA",
    title: "Find a place that\nfeels like yours",
    body:
      "From coastal homes to quiet city escapes, discover stays that match how you travel.",
  },
  {
    id: "lake-cabin",
    image: require("../../../assets/images/onboarding-lake.jpg"),
    imagePosition: "center",
    location: "Lake Tahoe, CA",
    title: "Stay somewhere\nworth remembering",
    body:
      "Explore distinctive stays, local favorites, and unforgettable places made for every kind of trip.",
  },
];
