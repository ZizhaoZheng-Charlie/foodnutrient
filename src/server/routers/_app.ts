import { router, publicProcedure, z, api } from "../trpc";

export const appRouter = router({
  hello: publicProcedure.query(() => {
    return {
      message: "Hello from tRPC!",
    };
  }),
  greet: publicProcedure
    .input(
      z.object({
        name: z.string().min(1, "Name is required"),
        age: z.number().int().positive().optional(),
      })
    )
    .query(({ input }) => {
      return {
        message: `Hello, ${input.name}!`,
        age: input.age ? `You are ${input.age} years old.` : undefined,
      };
    }),
  foods: router({
    search: publicProcedure
      .input(
        z.object({
          searchTerm: z.string(),
          limit: z.number().int().positive().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        return await ctx.convex.query(api.foods.searchFoods, {
          searchTerm: input.searchTerm,
          limit: input.limit,
        });
      }),
  }),
  meals: router({
    create: publicProcedure
      .input(
        z.object({
          name: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await ctx.convex.mutation(api.meals.createMeal, {
          name: input.name,
        });
      }),
    addIngredient: publicProcedure
      .input(
        z.object({
          mealId: z.string(),
          fdcId: z.number(),
          description: z.string(),
          quantity: z.number().positive(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await ctx.convex.mutation(api.meals.addIngredient, {
          mealId: input.mealId as any,
          fdcId: input.fdcId,
          description: input.description,
          quantity: input.quantity,
        });
      }),
    removeIngredient: publicProcedure
      .input(
        z.object({
          mealId: z.string(),
          ingredientIndex: z.number().int().nonnegative(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await ctx.convex.mutation(api.meals.removeIngredient, {
          mealId: input.mealId as any,
          ingredientIndex: input.ingredientIndex,
        });
      }),
    updateIngredientQuantity: publicProcedure
      .input(
        z.object({
          mealId: z.string(),
          ingredientIndex: z.number().int().nonnegative(),
          quantity: z.number().positive(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await ctx.convex.mutation(api.meals.updateIngredientQuantity, {
          mealId: input.mealId as any,
          ingredientIndex: input.ingredientIndex,
          quantity: input.quantity,
        });
      }),
    getWithNutrients: publicProcedure
      .input(
        z.object({
          mealId: z.string(),
        })
      )
      .query(async ({ ctx, input }) => {
        return await ctx.convex.query(api.meals.getMealWithNutrients, {
          mealId: input.mealId as any,
        });
      }),
    list: publicProcedure
      .input(
        z.object({
          limit: z.number().int().positive().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        return await ctx.convex.query(api.meals.listMeals, {
          limit: input.limit,
        });
      }),
    delete: publicProcedure
      .input(
        z.object({
          mealId: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await ctx.convex.mutation(api.meals.deleteMeal, {
          mealId: input.mealId as any,
        });
      }),
  }),
  userProfiles: router({
    upsert: publicProcedure
      .input(
        z.object({
          gender: z.enum(["male", "female"]),
          weight: z.number().positive(),
          height: z.number().positive(),
          age: z.number().int().positive(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await ctx.convex.mutation(api.userProfiles.upsertUserProfile, {
          gender: input.gender,
          weight: input.weight,
          height: input.height,
          age: input.age,
        });
      }),
    get: publicProcedure.query(async ({ ctx }) => {
      return await ctx.convex.query(api.userProfiles.getUserProfile, {});
    }),
    calculateBMR: publicProcedure
      .input(
        z.object({
          gender: z.enum(["male", "female"]),
          weight: z.number().positive(),
          height: z.number().positive(),
          age: z.number().int().positive(),
        })
      )
      .query(async ({ ctx, input }) => {
        return await ctx.convex.query(api.userProfiles.calculateBMRFunction, {
          gender: input.gender,
          weight: input.weight,
          height: input.height,
          age: input.age,
        });
      }),
  }),
});

export type AppRouter = typeof appRouter;
