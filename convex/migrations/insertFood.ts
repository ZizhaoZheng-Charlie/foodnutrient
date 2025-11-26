import { internalMutation } from "../_generated/server";
import { v } from "convex/values";

export const upsertFood = internalMutation({
  args: {
    food: v.object({
      fdcId: v.number(),
      description: v.string(),
      foodClass: v.string(),
      dataType: v.string(),
      ndbNumber: v.optional(v.number()),
      publicationDate: v.string(),
      isHistoricalReference: v.boolean(),
      foodCategory: v.object({
        id: v.optional(v.number()),
        code: v.optional(v.string()),
        description: v.string(),
      }),
      foodNutrients: v.array(v.any()),
      foodPortions: v.array(v.any()),
      nutrientConversionFactors: v.optional(v.array(v.any())),
      foodAttributes: v.optional(v.array(v.any())),
      inputFoods: v.optional(v.array(v.any())),
    }),
  },
  handler: async (ctx, args) => {
    // Check if food already exists by fdcId
    const existing = await ctx.db
      .query("foods")
      .withIndex("by_fdcId", (q) => q.eq("fdcId", args.food.fdcId))
      .first();

    if (existing) {
      // Update existing food
      await ctx.db.patch(existing._id, args.food);
      return { id: existing._id, action: "updated" as const };
    } else {
      // Insert new food
      const foodId = await ctx.db.insert("foods", args.food);
      return { id: foodId, action: "inserted" as const };
    }
  },
});
