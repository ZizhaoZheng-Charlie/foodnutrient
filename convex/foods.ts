import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getFoodById = query({
  args: { fdcId: v.number() },
  handler: async (ctx, args) => {
    const food = await ctx.db
      .query("foods")
      .withIndex("by_fdcId", (q) => q.eq("fdcId", args.fdcId))
      .first();

    // Only return foundation foods
    if (food && food.foodClass === "Foundation") {
      return food;
    }

    return null;
  },
});

export const searchFoods = query({
  args: {
    searchTerm: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;
    const searchLower = args.searchTerm.toLowerCase().trim();

    if (searchLower.length === 0) {
      return [];
    }

    // Split search term into words for better matching
    const searchWords = searchLower.split(/\s+/).filter((w) => w.length > 0);

    if (searchWords.length === 0) {
      return [];
    }

    const results: any[] = [];

    // Scan through all foods and filter by description
    // We'll scan a reasonable number to find matches
    const maxScan = 10000; // Increased to search more foods

    const foods = await ctx.db.query("foods").take(maxScan);

    // Filter by search term - check if all words appear in description
    // Prioritize Foundation foods but include all matches
    for (const food of foods) {
      const descriptionLower = food.description.toLowerCase();

      // Check if all search words are present in the description
      const matches = searchWords.every((word) =>
        descriptionLower.includes(word)
      );

      if (matches) {
        results.push(food);
        if (results.length >= limit) {
          break;
        }
      }
    }

    // Sort results: Foundation foods first, then others
    results.sort((a, b) => {
      if (a.foodClass === "Foundation" && b.foodClass !== "Foundation") {
        return -1;
      }
      if (a.foodClass !== "Foundation" && b.foodClass === "Foundation") {
        return 1;
      }
      return 0;
    });

    return results;
  },
});

export const getFoodsByCategory = query({
  args: {
    category: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;
    return await ctx.db
      .query("foods")
      .withIndex("by_category", (q) =>
        q.eq("foodCategory.description", args.category)
      )
      .take(limit);
  },
});

export const listFoods = query({
  args: {
    limit: v.optional(v.number()),
    skip: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;
    const skip = args.skip ?? 0;

    const foods = await ctx.db.query("foods").collect();
    return foods.slice(skip, skip + limit);
  },
});

export const getFoodCount = query({
  args: {},
  handler: async (ctx) => {
    const foods = await ctx.db.query("foods").collect();
    return foods.length;
  },
});

export const getFoundationFoodCount = query({
  args: {},
  handler: async (ctx) => {
    const foods = await ctx.db
      .query("foods")
      .withIndex("by_foodClass", (q) => q.eq("foodClass", "Foundation"))
      .collect();
    return foods.length;
  },
});
