import { internalQuery } from "../_generated/server";
import { v } from "convex/values";

export const checkFoodExists = internalQuery({
  args: {
    fdcId: v.number(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("foods")
      .withIndex("by_fdcId", (q) => q.eq("fdcId", args.fdcId))
      .first();
    return existing !== null;
  },
});
