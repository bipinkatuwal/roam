import { defineField, defineType } from "sanity";

export const dateRange = defineType({
  name: "dateRange",
  title: "Unavailable date range",
  type: "object",
  fields: [
    defineField({
      name: "startDate",
      title: "Start date",
      type: "date",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "endDate",
      title: "End date",
      type: "date",
      validation: (rule) =>
        rule.required().custom((endDate, context) => {
          const parent = context.parent;
          const startDate =
            parent && typeof parent === "object" && "startDate" in parent
              ? parent.startDate
              : undefined;
          if (typeof endDate !== "string" || typeof startDate !== "string") {
            return true;
          }
          return (
            endDate >= startDate ||
            "End date must be the same as or later than the start date."
          );
        }),
    }),
    defineField({
      name: "reason",
      type: "string",
      options: {
        list: [
          { title: "Booked", value: "booked" },
          { title: "Owner block", value: "ownerBlock" },
          { title: "Unavailable", value: "unavailable" },
        ],
      },
      initialValue: "unavailable",
      validation: (rule) => rule.required(),
    }),
  ],
});
