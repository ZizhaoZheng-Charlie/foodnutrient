/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as foods from "../foods.js";
import type * as meals from "../meals.js";
import type * as migrations_checkFoodExists from "../migrations/checkFoodExists.js";
import type * as migrations_importFoodData from "../migrations/importFoodData.js";
import type * as migrations_insertFood from "../migrations/insertFood.js";
import type * as userProfiles from "../userProfiles.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  foods: typeof foods;
  meals: typeof meals;
  "migrations/checkFoodExists": typeof migrations_checkFoodExists;
  "migrations/importFoodData": typeof migrations_importFoodData;
  "migrations/insertFood": typeof migrations_insertFood;
  userProfiles: typeof userProfiles;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
