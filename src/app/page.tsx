import { IngredientList } from "@/components/IngredientList";
import { BMRCalculator } from "@/components/BMRCalculator";

export default function Home() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <main className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground">
            Food Nutrient Tracker
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Calculate your BMR and track nutrients from your meals
          </p>
        </div>
        <div className="mb-8">
          <BMRCalculator />
        </div>
        <IngredientList />
      </main>
    </div>
  );
}
