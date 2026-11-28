import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { defineField, defineType } from "sanity";

export const policy = defineType({
  name: "policy",
  title: "Policy",
  type: "document",
  icon: DocumentTextIcon,
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: (rule) => rule.required().min(3).max(100),
    }),
    defineField({
      name: "category",
      type: "string",
      options: {
        list: [
          { title: "Cancellation", value: "cancellation" },
          { title: "Check-in and checkout", value: "checkInOut" },
          { title: "House rules", value: "houseRules" },
          { title: "Pets", value: "pets" },
          { title: "Fees and payments", value: "feesPayments" },
          { title: "Safety", value: "safety" },
          { title: "Other", value: "other" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "exactText",
      title: "Policy text",
      type: "text",
      rows: 8,
      description:
        "Store the approved wording verbatim. Roam answers display this text without rewriting it.",
      validation: (rule) => rule.required().min(1).max(5000),
    }),
    defineField({
      name: "sourceNote",
      title: "Source or applicability note",
      type: "string",
      description: "Clarify where this policy applies; do not add unverified legal claims.",
      validation: (rule) => rule.max(300),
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
    select: { title: "title", subtitle: "category" },
  },
});
