import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const createMeal = mutation({
  args: {
    name: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const mealId = await ctx.db.insert("meals", {
      name: args.name,
      ingredients: [],
      createdAt: Date.now(),
    });
    return mealId;
  },
});

export const addIngredient = mutation({
  args: {
    mealId: v.id("meals"),
    fdcId: v.number(),
    description: v.string(),
    quantity: v.number(),
  },
  handler: async (ctx, args) => {
    const meal = await ctx.db.get(args.mealId);
    if (!meal) {
      throw new Error("Meal not found");
    }

    const newIngredient = {
      fdcId: args.fdcId,
      description: args.description,
      quantity: args.quantity,
    };

    await ctx.db.patch(args.mealId, {
      ingredients: [...meal.ingredients, newIngredient],
    });

    return { success: true };
  },
});

export const removeIngredient = mutation({
  args: {
    mealId: v.id("meals"),
    ingredientIndex: v.number(),
  },
  handler: async (ctx, args) => {
    const meal = await ctx.db.get(args.mealId);
    if (!meal) {
      throw new Error("Meal not found");
    }

    const updatedIngredients = meal.ingredients.filter(
      (_, index) => index !== args.ingredientIndex
    );

    await ctx.db.patch(args.mealId, {
      ingredients: updatedIngredients,
    });

    return { success: true };
  },
});

export const updateIngredientQuantity = mutation({
  args: {
    mealId: v.id("meals"),
    ingredientIndex: v.number(),
    quantity: v.number(),
  },
  handler: async (ctx, args) => {
    const meal = await ctx.db.get(args.mealId);
    if (!meal) {
      throw new Error("Meal not found");
    }

    const updatedIngredients = meal.ingredients.map((ingredient, index) =>
      index === args.ingredientIndex
        ? { ...ingredient, quantity: args.quantity }
        : ingredient
    );

    await ctx.db.patch(args.mealId, {
      ingredients: updatedIngredients,
    });

    return { success: true };
  },
});

export const getMeal = query({
  args: {
    mealId: v.id("meals"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.mealId);
  },
});

export const getMealWithNutrients = query({
  args: {
    mealId: v.id("meals"),
  },
  handler: async (ctx, args) => {
    const meal = await ctx.db.get(args.mealId);
    if (!meal) {
      return null;
    }

    // Get all foods for the ingredients
    const foods = await Promise.all(
      meal.ingredients.map(async (ingredient) => {
        const food = await ctx.db
          .query("foods")
          .withIndex("by_fdcId", (q) => q.eq("fdcId", ingredient.fdcId))
          .first();
        return { ingredient, food };
      })
    );

    // Calculate aggregated nutrients
    // Nutrients are typically per 100g, so we need to scale by quantity
    const nutrientMap = new Map<
      string,
      {
        name: string;
        unitName: string;
        totalAmount: number;
        nutrientId: number;
        number: string;
      }
    >();

    foods.forEach(({ ingredient, food }) => {
      if (!food) return;

      const scaleFactor = ingredient.quantity / 100; // Convert to per 100g basis

      food.foodNutrients.forEach((foodNutrient) => {
        if (!foodNutrient.amount) return;

        const nutrientKey = foodNutrient.nutrient.number;
        const amount = foodNutrient.amount * scaleFactor;

        if (nutrientMap.has(nutrientKey)) {
          const existing = nutrientMap.get(nutrientKey)!;
          existing.totalAmount += amount;
        } else {
          nutrientMap.set(nutrientKey, {
            name: foodNutrient.nutrient.name,
            unitName: foodNutrient.nutrient.unitName,
            totalAmount: amount,
            nutrientId: foodNutrient.nutrient.id,
            number: foodNutrient.nutrient.number,
          });
        }
      });
    });

    const aggregatedNutrients = Array.from(nutrientMap.values())
      .map((nutrient) => ({
        id: nutrient.nutrientId,
        number: nutrient.number,
        name: nutrient.name,
        unitName: nutrient.unitName,
        amount: Math.round(nutrient.totalAmount * 100) / 100, // Round to 2 decimal places
      }))
      .sort((a, b) => {
        // Sort by nutrient number (which typically indicates importance/rank)
        return a.number.localeCompare(b.number);
      });

    return {
      ...meal,
      foods,
      aggregatedNutrients,
    };
  },
});

export const listMeals = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;
    const meals = await ctx.db
      .query("meals")
      .withIndex("by_createdAt")
      .order("desc")
      .take(limit);
    return meals;
  },
});

export const deleteMeal = mutation({
  args: {
    mealId: v.id("meals"),
  },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.mealId);
    return { success: true };
  },
});
