# Food Nutrient Tracker

A comprehensive web application for tracking food nutrients, calculating Basal Metabolic Rate (BMR), and managing meals with detailed nutritional information. Built with Next.js, Convex, and tRPC.

## Features

- **BMR Calculator**: Calculate your Basal Metabolic Rate based on gender, weight, height, and age using the Mifflin-St Jeor equation
- **Food Search**: Search through a comprehensive food database from USDA.gov (FoodData Central)
- **Meal Management**: Create meals, add ingredients, and track nutritional information
- **Nutrient Tracking**: View detailed nutrient breakdowns for your meals including calories, macronutrients, vitamins, and minerals
- **User Profiles**: Save and manage your user profile with BMR calculations
- **Unit Conversions**: Support for both metric (kg) and imperial (lb) weight units

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Backend**: Convex (real-time database and serverless functions)
- **API**: tRPC (end-to-end typesafe APIs)
- **Styling**: Tailwind CSS 4
- **Data Source**: USDA FoodData Central Foundation Foods dataset from [usda.gov](https://www.usda.gov/) / [fdc.nal.usda.gov](https://fdc.nal.usda.gov/)

## Prerequisites

- Node.js 18+
- npm, yarn, pnpm, or bun
- A Convex account and project (sign up at [convex.dev](https://convex.dev))

## Getting Started

### 1. Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 2. Set Up Convex

1. Create a Convex account at [convex.dev](https://convex.dev)
2. Create a new project
3. Run the Convex setup:

```bash
npx convex dev
```

This will guide you through the setup process and create the necessary configuration files.

### 3. Import Food Data

The application uses the official USDA FoodData Central Foundation Foods dataset from [usda.gov](https://www.usda.gov/). This database contains comprehensive nutritional information for thousands of foods.

To import the data:

```bash
npm run import:foods
```

This will import food data from `dataset/FoodData_Central_foundation_food_json_2025-04-24.json` into your Convex database. The dataset includes:

- Food descriptions and classifications
- Complete nutrient profiles (macronutrients, vitamins, minerals)
- Food portions and serving sizes
- Nutrient conversion factors

**Note**: You can download the latest dataset from [USDA FoodData Central](https://fdc.nal.usda.gov/download-datasets.html) and replace the JSON file in the `dataset/` folder if needed.

### 4. Run the Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## Project Structure

```
foodnutrient/
├── convex/              # Convex backend functions and schema
│   ├── foods.ts        # Food search and retrieval functions
│   ├── meals.ts        # Meal management functions
│   ├── userProfiles.ts # User profile and BMR calculation functions
│   ├── schema.ts       # Database schema definitions
│   └── migrations/     # Data migration scripts
├── src/
│   ├── app/            # Next.js app router pages
│   ├── components/     # React components
│   │   ├── BMRCalculator.tsx
│   │   ├── IngredientList.tsx
│   │   └── providers/
│   ├── server/         # tRPC server setup and routers
│   ├── types/          # TypeScript type definitions
│   └── utils/          # Utility functions
├── dataset/            # Food data JSON files
└── scripts/            # Data import scripts
```

## Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build the application for production
- `npm run start` - Start the production server
- `npm run lint` - Run ESLint
- `npm run import:foods` - Import food data from the dataset

## Database Schema

The application uses three main tables:

- **foods**: Stores food items with nutritional information from the USDA FoodData Central database (usda.gov)
- **meals**: Stores user-created meals with ingredients and quantities
- **userProfiles**: Stores user profile information including BMR calculations

## API Routes

The application uses tRPC for type-safe API calls. Main routers include:

- `foods.search` - Search for foods in the database
- `meals.*` - Create, read, update, and delete meals
- `userProfiles.*` - Manage user profiles and calculate BMR

## BMR Calculation

The application uses the Mifflin-St Jeor equation for BMR calculation:

- **Male**: `10 × weight(kg) + 6.25 × height(cm) – 5 × age + 5`
- **Female**: `10 × weight(kg) + 6.25 × height(cm) – 5 × age – 161`

## Data Source

This application uses the official **USDA FoodData Central** database from [usda.gov](https://www.usda.gov/). The FoodData Central database is maintained by the U.S. Department of Agriculture and provides comprehensive nutritional information for thousands of foods.

- **Official Website**: [fdc.nal.usda.gov](https://fdc.nal.usda.gov/)
- **Download Datasets**: [fdc.nal.usda.gov/download-datasets.html](https://fdc.nal.usda.gov/download-datasets.html)
- **API Documentation**: [fdc.nal.usda.gov/api-guide.html](https://fdc.nal.usda.gov/api-guide.html)

The dataset used in this project is the Foundation Foods JSON format, which includes detailed nutrient profiles, food portions, and metadata for each food item.

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Convex Documentation](https://docs.convex.dev)
- [tRPC Documentation](https://trpc.io)
- [USDA FoodData Central](https://fdc.nal.usda.gov/)

## License

This project is private and proprietary.
