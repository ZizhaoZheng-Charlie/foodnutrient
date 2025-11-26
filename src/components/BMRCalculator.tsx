"use client";

import { useState, useEffect } from "react";
import { trpc } from "@/utils/trpc";
import {
  type WeightUnit,
  convertWeight,
  kgToLb,
  lbToKg,
} from "@/utils/unitConversions";

const WEIGHT_UNIT_KEY = "weightUnit";

export function BMRCalculator() {
  const [gender, setGender] = useState<"male" | "female">("male");
  const [weight, setWeight] = useState<string>("70");
  const [height, setHeight] = useState<string>("170");
  const [age, setAge] = useState<string>("30");
  const [isCalculated, setIsCalculated] = useState(false);
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(WEIGHT_UNIT_KEY);
      return saved === "kg" || saved === "lb" ? saved : "kg";
    }
    return "kg";
  });

  const calculateBMRQuery = trpc.userProfiles.calculateBMR.useQuery(
    {
      gender,
      weight:
        weightUnit === "lb"
          ? lbToKg(parseFloat(weight) || 0)
          : parseFloat(weight) || 0,
      height: parseFloat(height) || 0,
      age: parseInt(age) || 0,
    },
    { enabled: false }
  );

  const upsertProfileMutation = trpc.userProfiles.upsert.useMutation();
  const { data: userProfile, refetch: refetchProfile } =
    trpc.userProfiles.get.useQuery();

  const handleCalculate = () => {
    if (!weight || !height || !age) {
      alert("Please fill in all fields");
      return;
    }

    const weightNum = parseFloat(weight);
    const heightNum = parseFloat(height);
    const ageNum = parseInt(age);

    if (weightNum <= 0 || heightNum <= 0 || ageNum <= 0) {
      alert("Please enter valid positive numbers");
      return;
    }

    calculateBMRQuery.refetch();
    setIsCalculated(true);
  };

  const handleSave = () => {
    if (!weight || !height || !age) {
      alert("Please fill in all fields");
      return;
    }

    const weightNum = parseFloat(weight);
    const heightNum = parseFloat(height);
    const ageNum = parseInt(age);

    if (weightNum <= 0 || heightNum <= 0 || ageNum <= 0) {
      alert("Please enter valid positive numbers");
      return;
    }

    // Convert weight to kg for storage (backend expects kg)
    const weightInKg = weightUnit === "lb" ? lbToKg(weightNum) : weightNum;

    upsertProfileMutation.mutate(
      {
        gender,
        weight: weightInKg,
        height: heightNum,
        age: ageNum,
      },
      {
        onSuccess: () => {
          refetchProfile();
          setIsCalculated(true);
        },
      }
    );
  };

  // Handle weight unit change
  const handleWeightUnitChange = (newUnit: WeightUnit) => {
    if (newUnit === weightUnit) return;

    const currentWeightNum = parseFloat(weight);
    if (!isNaN(currentWeightNum) && currentWeightNum > 0) {
      const convertedWeight = convertWeight(
        currentWeightNum,
        weightUnit,
        newUnit
      );
      setWeight(convertedWeight.toFixed(1));
    }
    setWeightUnit(newUnit);
    if (typeof window !== "undefined") {
      localStorage.setItem(WEIGHT_UNIT_KEY, newUnit);
    }
    setIsCalculated(false);
  };

  // Load saved profile if exists
  useEffect(() => {
    if (userProfile) {
      setGender(userProfile.gender);
      // Convert weight from kg to selected unit
      const weightInSelectedUnit =
        weightUnit === "lb" ? kgToLb(userProfile.weight) : userProfile.weight;
      setWeight(weightInSelectedUnit.toFixed(1));
      setHeight(userProfile.height.toString());
      setAge(userProfile.age.toString());
      setIsCalculated(true);
    }
  }, [userProfile, weightUnit]);

  const bmr = calculateBMRQuery.data || userProfile?.bmr || 0;

  return (
    <div className="rounded-lg bg-card p-6 shadow-sm">
      <h2 className="mb-4 text-2xl font-semibold text-card-foreground">
        BMR Calculator
      </h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Basal Metabolic Rate (BMR) is the number of calories your body burns at
        rest.
      </p>

      <div className="space-y-4">
        {/* Gender Selection */}
        <div>
          <label className="mb-2 block text-sm font-medium text-card-foreground">
            Gender
          </label>
          <div className="flex gap-4">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="gender"
                value="male"
                checked={gender === "male"}
                onChange={(e) => setGender(e.target.value as "male")}
                className="h-4 w-4 text-primary focus:ring-primary"
              />
              <span className="text-foreground">Male</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="gender"
                value="female"
                checked={gender === "female"}
                onChange={(e) => setGender(e.target.value as "female")}
                className="h-4 w-4 text-primary focus:ring-primary"
              />
              <span className="text-foreground">Female</span>
            </label>
          </div>
        </div>

        {/* Weight */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="block text-sm font-medium text-card-foreground">
              Weight
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleWeightUnitChange("kg")}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  weightUnit === "kg"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                kg
              </button>
              <button
                type="button"
                onClick={() => handleWeightUnitChange("lb")}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  weightUnit === "lb"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                lb
              </button>
            </div>
          </div>
          <input
            type="number"
            value={weight}
            onChange={(e) => {
              setWeight(e.target.value);
              setIsCalculated(false);
            }}
            placeholder={weightUnit === "kg" ? "70" : "154"}
            min="1"
            step="0.1"
            className="w-full rounded-md border border-border bg-background px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            {weightUnit === "kg"
              ? "Enter weight in kilograms"
              : "Enter weight in pounds"}
          </p>
        </div>

        {/* Height */}
        <div>
          <label className="mb-2 block text-sm font-medium text-card-foreground">
            Height (cm)
          </label>
          <input
            type="number"
            value={height}
            onChange={(e) => {
              setHeight(e.target.value);
              setIsCalculated(false);
            }}
            placeholder="170"
            min="1"
            step="0.1"
            className="w-full rounded-md border border-border bg-background px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Age */}
        <div>
          <label className="mb-2 block text-sm font-medium text-card-foreground">
            Age (years)
          </label>
          <input
            type="number"
            value={age}
            onChange={(e) => {
              setAge(e.target.value);
              setIsCalculated(false);
            }}
            placeholder="30"
            min="1"
            step="1"
            className="w-full rounded-md border border-border bg-background px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleCalculate}
            disabled={calculateBMRQuery.isFetching}
            className="flex-1 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {calculateBMRQuery.isFetching ? "Calculating..." : "Calculate BMR"}
          </button>
          <button
            onClick={handleSave}
            disabled={upsertProfileMutation.isPending}
            className="flex-1 rounded-md border border-border bg-background px-4 py-2 font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
          >
            {upsertProfileMutation.isPending ? "Saving..." : "Save Profile"}
          </button>
        </div>

        {/* BMR Result */}
        {isCalculated && bmr > 0 && (
          <div className="mt-4 rounded-md border-2 border-primary bg-primary p-4">
            <p className="text-sm font-medium text-primary-foreground">
              Your BMR
            </p>
            <p className="mt-1 text-3xl font-bold text-primary-foreground">
              {bmr.toFixed(2)} kcal/day
            </p>
            <p className="mt-2 text-xs text-primary-foreground/80">
              {gender === "male"
                ? "Formula: 10 × weight(kg) + 6.25 × height(cm) – 5 × age + 5"
                : "Formula: 10 × weight(kg) + 6.25 × height(cm) – 5 × age – 161"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
