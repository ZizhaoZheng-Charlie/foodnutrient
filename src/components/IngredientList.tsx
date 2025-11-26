"use client";

import { useState, useEffect } from "react";
import { trpc } from "@/utils/trpc";
import type { MealWithNutrients } from "@/types/meal";

export function IngredientList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFood, setSelectedFood] = useState<{
    fdcId: number;
    description: string;
  } | null>(null);
  const [quantity, setQuantity] = useState<string>("100");
  const [mealId, setMealId] = useState<string | null>(null);

  // Create meal on mount
  const createMealMutation = trpc.meals.create.useMutation();
  const addIngredientMutation = trpc.meals.addIngredient.useMutation();
  const removeIngredientMutation = trpc.meals.removeIngredient.useMutation();
  const updateQuantityMutation =
    trpc.meals.updateIngredientQuantity.useMutation();

  // Search for foods
  const {
    data: searchResults,
    isLoading: isSearching,
    error: searchError,
  } = trpc.foods.search.useQuery(
    { searchTerm, limit: 10 },
    { enabled: searchTerm.length >= 2 }
  );

  // Get meal with nutrients
  const { data: mealData, refetch: refetchMeal } =
    trpc.meals.getWithNutrients.useQuery(
      { mealId: mealId! },
      { enabled: !!mealId }
    );

  // Get user profile for BMR comparison
  const { data: userProfile } = trpc.userProfiles.get.useQuery();

  // Initialize meal on mount
  useEffect(() => {
    if (!mealId) {
      createMealMutation.mutate(
        {},
        {
          onSuccess: (id) => {
            setMealId(id);
          },
        }
      );
    }
  }, [mealId]);

  const handleAddIngredient = () => {
    if (!selectedFood || !mealId) return;

    const quantityNum = parseFloat(quantity);
    if (isNaN(quantityNum) || quantityNum <= 0) {
      alert("Please enter a valid quantity");
      return;
    }

    addIngredientMutation.mutate(
      {
        mealId,
        fdcId: selectedFood.fdcId,
        description: selectedFood.description,
        quantity: quantityNum,
      },
      {
        onSuccess: () => {
          refetchMeal();
          setSelectedFood(null);
          setSearchTerm("");
          setQuantity("100");
        },
      }
    );
  };

  const handleRemoveIngredient = (index: number) => {
    if (!mealId) return;

    removeIngredientMutation.mutate(
      { mealId, ingredientIndex: index },
      {
        onSuccess: () => {
          refetchMeal();
        },
      }
    );
  };

  const handleQuantityChange = (index: number, newQuantity: string) => {
    if (!mealId) return;

    const quantityNum = parseFloat(newQuantity);
    if (isNaN(quantityNum) || quantityNum <= 0) {
      return;
    }

    updateQuantityMutation.mutate(
      { mealId, ingredientIndex: index, quantity: quantityNum },
      {
        onSuccess: () => {
          refetchMeal();
        },
      }
    );
  };

  // Get macro nutrients
  const getMacroNutrients = (
    nutrients: MealWithNutrients["aggregatedNutrients"]
  ) => {
    const macros = {
      calories: nutrients.find((n) => n.number === "208"), // Energy (kcal)
      protein: nutrients.find((n) => n.number === "203"), // Protein
      fat: nutrients.find((n) => n.number === "204"), // Total lipid (fat)
      carbs: nutrients.find((n) => n.number === "205"), // Carbohydrate, by difference
    };
    return macros;
  };

  // Get top nutrients to display (most common ones)
  const getTopNutrients = (
    nutrients: MealWithNutrients["aggregatedNutrients"]
  ) => {
    const importantNutrients = [
      "208", // Energy (kcal)
      "203", // Protein
      "204", // Total lipid (fat)
      "205", // Carbohydrate, by difference
      "269", // Sugars, total including NLEA
      "291", // Fiber, total dietary
      "301", // Calcium, Ca
      "303", // Iron, Fe
      "304", // Magnesium, Mg
      "305", // Phosphorus, P
      "306", // Potassium, K
      "307", // Sodium, Na
      "318", // Vitamin A, IU
      "401", // Vitamin C, total ascorbic acid
    ];

    return nutrients
      .filter((n) => importantNutrients.includes(n.number))
      .sort((a, b) => {
        const indexA = importantNutrients.indexOf(a.number);
        const indexB = importantNutrients.indexOf(b.number);
        return indexA - indexB;
      });
  };

  if (!mealId || !mealData) {
    return (
      <div className="rounded-lg bg-card p-6 text-card-foreground">
        <p>Loading meal...</p>
      </div>
    );
  }

  const topNutrients = getTopNutrients(mealData.aggregatedNutrients);
  const macros = getMacroNutrients(mealData.aggregatedNutrients);
  const calories = macros.calories?.amount || 0;
  const protein = macros.protein?.amount || 0;
  const fat = macros.fat?.amount || 0;
  const carbs = macros.carbs?.amount || 0;

  // Calculate calories from macros (for verification)
  // Protein: 4 kcal/g, Carbs: 4 kcal/g, Fat: 9 kcal/g
  const calculatedCalories = protein * 4 + carbs * 4 + fat * 9;

  // Calculate macro percentages
  const totalMacroCalories = protein * 4 + carbs * 4 + fat * 9;
  const proteinPercent =
    totalMacroCalories > 0 ? ((protein * 4) / totalMacroCalories) * 100 : 0;
  const carbsPercent =
    totalMacroCalories > 0 ? ((carbs * 4) / totalMacroCalories) * 100 : 0;
  const fatPercent =
    totalMacroCalories > 0 ? ((fat * 9) / totalMacroCalories) * 100 : 0;

  return (
    <div className="w-full max-w-4xl space-y-6">
      {/* Search and Add Section */}
      <div className="rounded-lg bg-card p-6 shadow-sm">
        <h2 className="mb-4 text-2xl font-semibold text-card-foreground">
          Add Ingredients
        </h2>

        <div className="space-y-4">
          {/* Search Input */}
          <div className="relative">
            <label className="mb-2 block text-sm font-medium text-card-foreground">
              Search for food
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Type to search for foods..."
              className="w-full rounded-md border border-border bg-background px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />

            {/* Search Results */}
            {isSearching && (
              <p className="mt-2 text-sm text-muted-foreground">Searching...</p>
            )}

            {searchError && (
              <p className="mt-2 text-sm text-red-500">
                Error searching: {searchError.message}
              </p>
            )}

            {searchTerm.length >= 2 &&
              !isSearching &&
              !searchError &&
              searchResults !== undefined && (
                <div className="absolute z-50 mt-2 w-full max-h-60 overflow-y-auto rounded-md border border-border bg-background shadow-lg">
                  {searchResults.length === 0 ? (
                    <p className="p-3 text-sm text-muted-foreground">
                      No foods found
                    </p>
                  ) : (
                    <ul className="divide-y divide-border">
                      {searchResults.map((food) => (
                        <li
                          key={food._id}
                          className="cursor-pointer px-4 py-2 hover:bg-muted transition-colors"
                          onClick={() => {
                            setSelectedFood({
                              fdcId: food.fdcId,
                              description: food.description,
                            });
                            setSearchTerm("");
                          }}
                        >
                          <div className="font-medium text-foreground">
                            {food.description}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {food.foodCategory?.description || "Unknown"}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
          </div>

          {/* Selected Food and Quantity */}
          {selectedFood && (
            <div className="rounded-md border border-border bg-muted/50 p-4">
              <div className="mb-3">
                <p className="font-medium text-foreground">
                  Selected: {selectedFood.description}
                </p>
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="mb-2 block text-sm font-medium text-card-foreground">
                    Quantity (grams)
                  </label>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="100"
                    min="0.1"
                    step="0.1"
                    className="w-full rounded-md border border-border bg-background px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={handleAddIngredient}
                    disabled={addIngredientMutation.isPending}
                    className="rounded-md bg-primary px-6 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                  >
                    {addIngredientMutation.isPending ? "Adding..." : "Add"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Ingredients List */}
      {mealData.ingredients.length > 0 && (
        <div className="rounded-lg bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-2xl font-semibold text-card-foreground">
            Ingredients ({mealData.ingredients.length})
          </h2>
          <div className="space-y-2">
            {mealData.ingredients.map((ingredient, index) => (
              <div
                key={index}
                className="flex items-center justify-between rounded-md border border-border bg-background p-4"
              >
                <div className="flex-1">
                  <p className="font-medium text-foreground">
                    {ingredient.description}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="number"
                      value={ingredient.quantity}
                      onChange={(e) =>
                        handleQuantityChange(index, e.target.value)
                      }
                      min="0.1"
                      step="0.1"
                      className="w-24 rounded-md border border-border bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <span className="text-sm text-muted-foreground">g</span>
                  </div>
                </div>
                <button
                  onClick={() => handleRemoveIngredient(index)}
                  disabled={removeIngredientMutation.isPending}
                  className="ml-4 rounded-md bg-red-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Macro Nutrients Section */}
      {calories > 0 && (
        <div className="rounded-lg bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-2xl font-semibold text-card-foreground">
            Macro Nutrients
          </h2>

          {/* Calories with BMR comparison */}
          <div className="mb-6 rounded-md border-2 border-primary bg-primary p-4">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-sm font-medium text-primary-foreground">
                  Total Calories
                </p>
                <p className="mt-1 text-4xl font-bold text-primary-foreground">
                  {calories.toFixed(0)} kcal
                </p>
              </div>
              {userProfile && userProfile.bmr > 0 && (
                <div className="text-right">
                  <p className="text-xs text-primary-foreground/80">vs BMR</p>
                  <p className="mt-1 text-lg font-semibold text-primary-foreground">
                    {((calories / userProfile.bmr) * 100).toFixed(1)}%
                  </p>
                  <p className="text-xs text-primary-foreground/80">
                    {userProfile.bmr.toFixed(0)} kcal/day
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Macro Breakdown */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {/* Protein */}
            <div className="rounded-md border border-border bg-background p-4">
              <p className="text-sm font-medium text-muted-foreground">
                Protein
              </p>
              <p className="mt-1 text-2xl font-bold text-foreground">
                {protein.toFixed(1)} g
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {proteinPercent.toFixed(1)}% of calories
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {(protein * 4).toFixed(0)} kcal
              </p>
            </div>

            {/* Carbs */}
            <div className="rounded-md border border-border bg-background p-4">
              <p className="text-sm font-medium text-muted-foreground">
                Carbohydrates
              </p>
              <p className="mt-1 text-2xl font-bold text-foreground">
                {carbs.toFixed(1)} g
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {carbsPercent.toFixed(1)}% of calories
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {(carbs * 4).toFixed(0)} kcal
              </p>
            </div>

            {/* Fat */}
            <div className="rounded-md border border-border bg-background p-4">
              <p className="text-sm font-medium text-muted-foreground">Fat</p>
              <p className="mt-1 text-2xl font-bold text-foreground">
                {fat.toFixed(1)} g
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {fatPercent.toFixed(1)}% of calories
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {(fat * 9).toFixed(0)} kcal
              </p>
            </div>
          </div>

          {/* Macro Ratio Visualization */}
          <div className="mt-4">
            <p className="mb-2 text-sm font-medium text-card-foreground">
              Macro Distribution
            </p>
            <div className="flex h-6 overflow-hidden rounded-md border border-border">
              <div
                className="bg-blue-500"
                style={{ width: `${proteinPercent}%` }}
                title={`Protein: ${proteinPercent.toFixed(1)}%`}
              />
              <div
                className="bg-green-500"
                style={{ width: `${carbsPercent}%` }}
                title={`Carbs: ${carbsPercent.toFixed(1)}%`}
              />
              <div
                className="bg-yellow-500"
                style={{ width: `${fatPercent}%` }}
                title={`Fat: ${fatPercent.toFixed(1)}%`}
              />
            </div>
            <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <div className="h-3 w-3 rounded bg-blue-500" />
                <span>Protein</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="h-3 w-3 rounded bg-green-500" />
                <span>Carbs</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="h-3 w-3 rounded bg-yellow-500" />
                <span>Fat</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Aggregated Nutrients */}
      {topNutrients.length > 0 && (
        <div className="rounded-lg bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-2xl font-semibold text-primary">
            Other Nutrients
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {topNutrients.map((nutrient) => (
              <div
                key={nutrient.id}
                className="rounded-md border p-3"
                style={{
                  backgroundColor: "var(--nutrient-box-bg)",
                  borderColor: "var(--nutrient-box-border)",
                }}
              >
                <p
                  className="text-sm font-medium"
                  style={{ color: "var(--nutrient-name-text)" }}
                >
                  {nutrient.name}
                </p>
                <p
                  className="mt-1 text-lg font-semibold"
                  style={{ color: "var(--nutrient-value-text)" }}
                >
                  {nutrient.amount.toFixed(2)} {nutrient.unitName}
                </p>
              </div>
            ))}
          </div>

          {/* Show all nutrients link/expand */}
          {mealData.aggregatedNutrients.length > topNutrients.length && (
            <details className="mt-4">
              <summary className="cursor-pointer text-sm font-medium text-primary hover:underline">
                Show all {mealData.aggregatedNutrients.length} nutrients
              </summary>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {mealData.aggregatedNutrients
                  .filter((n) => !topNutrients.some((tn) => tn.id === n.id))
                  .map((nutrient) => (
                    <div
                      key={nutrient.id}
                      className="rounded-md border p-3"
                      style={{
                        backgroundColor: "var(--nutrient-box-bg)",
                        borderColor: "var(--nutrient-box-border)",
                      }}
                    >
                      <p
                        className="text-sm font-medium"
                        style={{ color: "var(--nutrient-name-text)" }}
                      >
                        {nutrient.name}
                      </p>
                      <p
                        className="mt-1 text-lg font-semibold"
                        style={{ color: "var(--nutrient-value-text)" }}
                      >
                        {nutrient.amount.toFixed(2)} {nutrient.unitName}
                      </p>
                    </div>
                  ))}
              </div>
            </details>
          )}
        </div>
      )}

      {/* Empty State */}
      {mealData.ingredients.length === 0 && (
        <div className="rounded-lg bg-card p-6 text-center shadow-sm">
          <p className="text-muted-foreground">
            No ingredients yet. Search and add foods to see their nutrients!
          </p>
        </div>
      )}
    </div>
  );
}
