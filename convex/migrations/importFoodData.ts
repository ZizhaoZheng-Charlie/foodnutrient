import { action } from "../_generated/server";
import { v } from "convex/values";
import { internal } from "../_generated/api";

type ImportResult =
  | { fdcId: number; status: "inserted"; id: string }
  | { fdcId: number; status: "updated"; id: string }
  | { fdcId: number; status: "error"; error: string };

export const importFoodDataBatch = action({
  args: {
    foods: v.array(v.any()),
  },
  handler: async (
    ctx,
    args
  ): Promise<{
    processed: number;
    results: ImportResult[];
  }> => {
    const results: ImportResult[] = [];

    for (const food of args.foods) {
      try {
        // Upsert the food (insert or update)
        const result = await ctx.runMutation(
          internal.migrations.insertFood.upsertFood,
          {
            food: {
              fdcId: food.fdcId,
              description: food.description,
              foodClass: food.foodClass,
              dataType: food.dataType,
              ndbNumber: food.ndbNumber,
              publicationDate: food.publicationDate,
              isHistoricalReference: food.isHistoricalReference ?? false,
              foodCategory: food.foodCategory,
              foodNutrients: food.foodNutrients || [],
              foodPortions: food.foodPortions || [],
              nutrientConversionFactors: food.nutrientConversionFactors || [],
              foodAttributes: food.foodAttributes || [],
              inputFoods: food.inputFoods || [],
            },
          }
        );

        results.push({
          fdcId: food.fdcId,
          status: result.action,
          id: result.id,
        });
      } catch (error) {
        console.error(`Error processing food ${food.fdcId}:`, error);
        results.push({
          fdcId: food.fdcId,
          status: "error",
          error: String(error),
        });
      }
    }

    return {
      processed: results.length,
      results,
    };
  },
});
