import { defineField, defineType } from "sanity";

export const stayLocation = defineType({
  name: "stayLocation",
  title: "Location",
  type: "object",
  fields: [
    defineField({
      name: "city",
      type: "string",
      validation: (rule) => rule.required().max(100),
    }),
    defineField({
      name: "region",
      title: "State or region",
      type: "string",
      validation: (rule) => rule.required().max(100),
    }),
    defineField({
      name: "country",
      type: "string",
      initialValue: "United States",
      validation: (rule) => rule.required().max(100),
    }),
    defineField({
      name: "coordinates",
      type: "geopoint",
      description: "Approximate public map pin; do not store a host's private address.",
    }),
  ],
});
