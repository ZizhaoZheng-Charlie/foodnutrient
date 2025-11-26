import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  foods: defineTable({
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
    foodNutrients: v.array(
      v.object({
        id: v.number(),
        type: v.string(),
        nutrient: v.object({
          id: v.number(),
          number: v.string(),
          name: v.string(),
          rank: v.number(),
          unitName: v.string(),
        }),
        amount: v.optional(v.number()),
        dataPoints: v.optional(v.number()),
        min: v.optional(v.number()),
        max: v.optional(v.number()),
        median: v.optional(v.number()),
        footnote: v.optional(v.string()),
        foodNutrientDerivation: v.optional(v.any()),
      })
    ),
    foodPortions: v.array(
      v.object({
        id: v.number(),
        value: v.number(),
        measureUnit: v.object({
          id: v.number(),
          name: v.string(),
          abbreviation: v.string(),
        }),
        modifier: v.optional(v.string()),
        gramWeight: v.number(),
        sequenceNumber: v.number(),
        amount: v.number(),
        minYearAcquired: v.optional(v.number()),
      })
    ),
    nutrientConversionFactors: v.optional(
      v.array(
        v.object({
          type: v.string(),
          proteinValue: v.optional(v.number()),
          fatValue: v.optional(v.number()),
          carbohydrateValue: v.optional(v.number()),
          nitrogenValue: v.optional(v.number()),
          value: v.optional(v.number()),
        })
      )
    ),
    foodAttributes: v.optional(v.array(v.any())),
    inputFoods: v.optional(
      v.array(
        v.object({
          id: v.number(),
          foodDescription: v.string(),
          inputFood: v.object({
            foodClass: v.string(),
            description: v.string(),
            dataType: v.string(),
            foodCategory: v.object({
              id: v.number(),
              code: v.string(),
              description: v.string(),
            }),
            fdcId: v.number(),
            publicationDate: v.string(),
          }),
        })
      )
    ),
  })
    .index("by_fdcId", ["fdcId"])
    .index("by_description", ["description"])
    .index("by_category", ["foodCategory.description"])
    .index("by_dataType", ["dataType"])
    .index("by_foodClass", ["foodClass"]),
  meals: defineTable({
    name: v.optional(v.string()),
    ingredients: v.array(
      v.object({
        fdcId: v.number(),
        description: v.string(),
        quantity: v.number(), // in grams
      })
    ),
    createdAt: v.number(),
  }).index("by_createdAt", ["createdAt"]),
  userProfiles: defineTable({
    gender: v.union(v.literal("male"), v.literal("female")),
    weight: v.number(), // in kg
    height: v.number(), // in cm
    age: v.number(),
    bmr: v.number(), // calculated BMR
    updatedAt: v.number(),
  }).index("by_updatedAt", ["updatedAt"]),
});
