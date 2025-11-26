import { ConvexHttpClient } from "convex/browser";
import * as fs from "fs";
import * as path from "path";
import { api } from "../convex/_generated/api";

const CONVEX_URL =
  process.env.NEXT_PUBLIC_CONVEX_URL ||
  process.env.CONVEX_URL

if (!CONVEX_URL) {
  console.error(
    "Error: CONVEX_URL or NEXT_PUBLIC_CONVEX_URL environment variable is required"
  );
  process.exit(1);
}

// For server-side scripts, you may need to set CONVEX_ADMIN_KEY
// if your deployment requires authentication
const client = new ConvexHttpClient(CONVEX_URL);

async function importFoodData() {
  const filePath = path.join(
    process.cwd(),
    "dataset",
    "FoodData_Central_foundation_food_json_2025-04-24.json"
  );

  console.log("Reading JSON file...");
  const fileContent = fs.readFileSync(filePath, "utf-8");
  const data = JSON.parse(fileContent) as any;

  // The JSON file has a FoundationFoods key containing the array
  const foods = data.FoundationFoods || (Array.isArray(data) ? data : []);

  if (!Array.isArray(foods) || foods.length === 0) {
    console.error(
      "Error: No foods found in JSON file. Expected array in 'FoundationFoods' key or root array."
    );
    process.exit(1);
  }

  console.log(`Found ${foods.length} foods to import`);
  console.log(`Using Convex URL: ${CONVEX_URL}`);
  console.log("Starting import process...\n");

  const batchSize = 10; // Reduced batch size to avoid timeouts and memory issues
  let processed = 0;
  let inserted = 0;
  let updated = 0;
  let errors = 0;

  for (let i = 0; i < foods.length; i += batchSize) {
    const batch = foods.slice(i, i + batchSize);
    const batchNumber = Math.floor(i / batchSize) + 1;
    const totalBatches = Math.ceil(foods.length / batchSize);

    console.log(
      `Processing batch ${batchNumber}/${totalBatches} (items ${i + 1}-${Math.min(i + batchSize, foods.length)})...`
    );

    try {
      const result = await client.action(
        api.migrations.importFoodData.importFoodDataBatch,
        {
          foods: batch,
        }
      );

      for (const item of result.results) {
        processed++;
        if (item.status === "inserted") {
          inserted++;
        } else if (item.status === "updated") {
          updated++;
        } else if (item.status === "error") {
          errors++;
          console.error(`  Error with fdcId ${item.fdcId}: ${item.error}`);
        }
      }

      console.log(
        `  Batch ${batchNumber} complete: ${result.processed} processed (${inserted} inserted, ${updated} updated, ${errors} errors)`
      );
      console.log(
        `  Progress: ${processed}/${foods.length} (${((processed / foods.length) * 100).toFixed(2)}%)\n`
      );

      // Small delay to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 100));
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : typeof error === "string"
            ? error
            : JSON.stringify(error);
      const errorStack = error instanceof Error ? error.stack : undefined;

      console.error(`\n❌ Error processing batch ${batchNumber}:`);
      console.error(`   Message: ${errorMessage}`);
      if (errorStack) {
        console.error(`   Stack: ${errorStack}`);
      }
      if (error && typeof error === "object" && "cause" in error) {
        console.error(`   Cause: ${error.cause}`);
      }
      console.error(`   Batch size: ${batch.length} items\n`);

      errors += batch.length;
      processed += batch.length;
    }
  }

  console.log("\n=== Import Complete ===");
  console.log(`Total processed: ${processed}`);
  console.log(`Inserted: ${inserted}`);
  console.log(`Updated: ${updated}`);
  console.log(`Errors: ${errors}`);
}

importFoodData()
  .then(() => {
    console.log("\nImport finished successfully!");
    process.exit(0);
  })
  .catch((error) => {
    const errorMessage =
      error instanceof Error
        ? error.message
        : typeof error === "string"
          ? error
          : JSON.stringify(error);
    const errorStack = error instanceof Error ? error.stack : undefined;

    console.error("\n❌ Import failed:");
    console.error(`   Message: ${errorMessage}`);
    if (errorStack) {
      console.error(`   Stack: ${errorStack}`);
    }
    if (error && typeof error === "object" && "cause" in error) {
      console.error(`   Cause: ${error.cause}`);
    }
    console.error("\nTroubleshooting:");
    console.error("  1. Verify CONVEX_URL is correct");
    console.error("  2. Check if deployment requires authentication");
    console.error("  3. Verify network connection");
    console.error("  4. Check Convex deployment status");
    process.exit(1);
  });
