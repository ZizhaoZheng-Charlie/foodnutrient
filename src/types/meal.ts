export interface Ingredient {
  fdcId: number;
  description: string;
  quantity: number; // in grams
}

export interface Meal {
  _id: string;
  _creationTime: number;
  name?: string;
  ingredients: Ingredient[];
  createdAt: number;
}

export interface AggregatedNutrient {
  id: number;
  number: string;
  name: string;
  unitName: string;
  amount: number;
}

export interface MealWithNutrients extends Meal {
  foods: Array<{
    ingredient: Ingredient;
    food: any | null;
  }>;
  aggregatedNutrients: AggregatedNutrient[];
}

