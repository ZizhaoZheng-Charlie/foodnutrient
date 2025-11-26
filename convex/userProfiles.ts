import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Calculate BMR using Mifflin-St Jeor Equation
function calculateBMR(
  gender: "male" | "female",
  weight: number,
  height: number,
  age: number
): number {
  if (gender === "male") {
    return 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    return 10 * weight + 6.25 * height - 5 * age - 161;
  }
}

export const upsertUserProfile = mutation({
  args: {
    gender: v.union(v.literal("male"), v.literal("female")),
    weight: v.number(),
    height: v.number(),
    age: v.number(),
  },
  handler: async (ctx, args) => {
    const bmr = calculateBMR(args.gender, args.weight, args.height, args.age);

    // For simplicity, we'll use a single user profile
    // In a real app, you'd use user authentication
    const existing = await ctx.db
      .query("userProfiles")
      .withIndex("by_updatedAt")
      .order("desc")
      .first();

    const profileData = {
      gender: args.gender,
      weight: args.weight,
      height: args.height,
      age: args.age,
      bmr: Math.round(bmr * 100) / 100, // Round to 2 decimal places
      updatedAt: Date.now(),
    };

    if (existing) {
      await ctx.db.patch(existing._id, profileData);
      return { ...existing, ...profileData };
    } else {
      const profileId = await ctx.db.insert("userProfiles", profileData);
      return { _id: profileId, ...profileData };
    }
  },
});

export const getUserProfile = query({
  args: {},
  handler: async (ctx) => {
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_updatedAt")
      .order("desc")
      .first();
    return profile;
  },
});

export const calculateBMRFunction = query({
  args: {
    gender: v.union(v.literal("male"), v.literal("female")),
    weight: v.number(),
    height: v.number(),
    age: v.number(),
  },
  handler: async (ctx, args) => {
    const bmr = calculateBMR(args.gender, args.weight, args.height, args.age);
    return Math.round(bmr * 100) / 100;
  },
});
