import { defineField, defineType } from "sanity";

export const stayPhoto = defineType({
  name: "stayPhoto",
  title: "Stay photo",
  type: "object",
  fields: [
    defineField({
      name: "url",
      title: "Image URL",
      type: "url",
      validation: (rule) => rule.required().uri({ scheme: ["https"] }),
    }),
    defineField({
      name: "alt",
      title: "Alternative text",
      type: "string",
      validation: (rule) => rule.required().max(180),
    }),
    defineField({
      name: "caption",
      type: "string",
      validation: (rule) => rule.max(180),
    }),
    defineField({
      name: "credit",
      type: "string",
      description: "Photographer or source attribution when known.",
    }),
  ],
});
