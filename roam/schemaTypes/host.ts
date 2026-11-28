import { UserIcon } from "@sanity/icons/User";
import { defineField, defineType } from "sanity";

export const host = defineType({
  name: "host",
  title: "Host",
  type: "document",
  icon: UserIcon,
  fields: [
    defineField({
      name: "name",
      type: "string",
      validation: (rule) => rule.required().min(2).max(80),
    }),
    defineField({
      name: "portraitUrl",
      title: "Portrait URL",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["https"] }),
    }),
    defineField({
      name: "portraitAlt",
      title: "Portrait alternative text",
      type: "string",
      hidden: ({ parent }) => !parent?.portraitUrl,
    }),
    defineField({
      name: "bio",
      type: "text",
      rows: 4,
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: "languages",
      type: "array",
      of: [defineField({ name: "language", type: "string" })],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: "responseTime",
      title: "Typical response time",
      type: "string",
      description: "Public-facing response information; do not enter private contact details.",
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
    select: { title: "name", subtitle: "responseTime" },
  },
});
