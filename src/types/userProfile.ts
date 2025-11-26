export interface UserProfile {
  _id: string;
  _creationTime: number;
  gender: "male" | "female";
  weight: number; // in kg
  height: number; // in cm
  age: number;
  bmr: number; // calculated BMR
  updatedAt: number;
}
