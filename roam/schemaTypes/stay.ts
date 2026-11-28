import { HomeIcon } from "@sanity/icons/Home";
import { defineArrayMember, defineField, defineType } from "sanity";

const amenityOptions = [
  { title: "Air conditioning", value: "airConditioning" },
  { title: "Beach access", value: "beachAccess" },
  { title: "Coffee maker", value: "coffeeMaker" },
  { title: "Fire pit", value: "firePit" },
  { title: "Fireplace", value: "fireplace" },
  { title: "Free parking", value: "freeParking" },
  { title: "Hot tub", value: "hotTub" },
  { title: "Kitchen", value: "kitchen" },
  { title: "Mountain view", value: "mountainView" },
  { title: "Ocean view", value: "oceanView" },
  { title: "Outdoor shower", value: "outdoorShower" },
  { title: "Pool", value: "pool" },
  { title: "Sauna", value: "sauna" },
  { title: "Washer and dryer", value: "washerDryer" },
  { title: "Wi-Fi", value: "wifi" },
  { title: "Workspace", value: "workspace" },
];

export const stay = defineType({
  name: "stay",
  title: "Stay",
  type: "document",
  icon: HomeIcon,
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: (rule) => rule.required().min(5).max(100),
    }),
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "listingStatus",
      title: "Listing status",
      type: "string",
      options: {
        list: [
          { title: "Active", value: "active" },
          { title: "Inactive", value: "inactive" },
        ],
        layout: "radio",
      },
      initialValue: "active",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "stayType",
      title: "Stay type",
      type: "string",
      options: {
        list: [
          { title: "Cabin", value: "cabin" },
          { title: "Beach stay", value: "beach" },
          { title: "City stay", value: "city" },
          { title: "Villa", value: "villa" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "nightlyRate",
      title: "Nightly rate",
      type: "number",
      validation: (rule) => rule.required().min(1).max(100000).precision(2),
    }),
    defineField({
      name: "currency",
      type: "string",
      options: { list: [{ title: "US Dollar (USD)", value: "USD" }] },
      initialValue: "USD",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "cleaningFee",
      type: "number",
      validation: (rule) => rule.min(0).max(100000).precision(2),
    }),
    defineField({
      name: "serviceFee",
      type: "number",
      validation: (rule) => rule.min(0).max(100000).precision(2),
    }),
    defineField({
      name: "taxRatePercent",
      title: "Estimated tax rate (%)",
      type: "number",
      description: "Only populate from verified local tax rules.",
      validation: (rule) => rule.min(0).max(100).precision(2),
    }),
    defineField({
      name: "guestCapacity",
      title: "Maximum guests",
      type: "number",
      validation: (rule) => rule.required().integer().min(1).max(100),
    }),
    defineField({
      name: "bedrooms",
      type: "number",
      validation: (rule) => rule.required().integer().min(0).max(100),
    }),
    defineField({
      name: "beds",
      type: "number",
      validation: (rule) => rule.required().integer().min(1).max(200),
    }),
    defineField({
      name: "bathrooms",
      type: "number",
      validation: (rule) => rule.required().min(0).max(100).precision(1),
    }),
    defineField({
      name: "amenities",
      type: "array",
      of: [
        defineArrayMember({
          type: "string",
          options: { list: amenityOptions },
        }),
      ],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: "petPolicy",
      title: "Pet policy",
      type: "string",
      options: {
        list: [
          { title: "Pets welcome", value: "allowed" },
          { title: "No pets", value: "notAllowed" },
          { title: "Service animals only", value: "serviceAnimalsOnly" },
          { title: "Ask the host", value: "askHost" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "averageRating",
      title: "Average rating",
      type: "number",
      validation: (rule) => rule.min(0).max(5).precision(1),
    }),
    defineField({
      name: "reviewCount",
      type: "number",
      validation: (rule) => rule.integer().min(0).max(10000000),
    }),
    defineField({
      name: "location",
      type: "stayLocation",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "availabilitySource",
      title: "Availability source",
      type: "string",
      description:
        "Distinguishes unverified dates from host-maintained calendars, calendar sync, and synthetic demo ranges.",
      options: {
        list: [
          { title: "Unverified", value: "unknown" },
          { title: "Host maintained", value: "hostManaged" },
          { title: "Calendar synced", value: "calendarSynced" },
          { title: "Synthetic sample dates", value: "sample" },
        ],
        layout: "radio",
      },
      initialValue: "unknown",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "unavailableDateRanges",
      title: "Unavailable dates",
      type: "array",
      of: [defineArrayMember({ type: "dateRange" })],
    }),
    defineField({
      name: "photos",
      type: "array",
      of: [defineArrayMember({ type: "stayPhoto" })],
      validation: (rule) => rule.min(1).max(20),
    }),
    defineField({
      name: "description",
      type: "text",
      rows: 6,
      validation: (rule) => rule.required().min(20).max(5000),
    }),
    defineField({
      name: "discoveryDescription",
      title: "Discovery description",
      type: "text",
      rows: 4,
      description:
        "Describes this stay's setting, atmosphere, and qualities. Keep it on this document so dataset embeddings can rank soft guest intent.",
      validation: (rule) => rule.required().min(20).max(2000),
    }),
    defineField({
      name: "highlights",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      validation: (rule) => rule.unique().max(12),
    }),
    defineField({
      name: "searchTags",
      title: "Search tags",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      description:
        "Soft-intent terms such as quiet, secluded, cozy, or bright; these rank, they do not replace exact filters.",
      validation: (rule) => rule.unique().max(30),
    }),
    defineField({
      name: "host",
      type: "reference",
      to: [{ type: "host" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "policies",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "policy" }] })],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: "bookingMode",
      title: "Booking mode",
      type: "string",
      options: {
        list: [
          { title: "Inquiry only", value: "inquiryOnly" },
          { title: "Request to book", value: "requestToBook" },
          { title: "Instant booking", value: "instantBooking" },
        ],
        layout: "radio",
      },
      initialValue: "inquiryOnly",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "isSampleData",
      title: "Sample data",
      type: "boolean",
      initialValue: false,
      readOnly: true,
    }),
    defineField({
      name: "seedKey",
      title: "Seed key",
      type: "string",
      hidden: ({ document }) => !document?.isSampleData,
      readOnly: true,
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "location.city" },
    prepare({ title, subtitle }) {
      return {
        title: title ?? "Untitled stay",
        subtitle,
      };
    },
  },
});
