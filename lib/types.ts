// Shared domain types for NutriPlan

export interface Ingredient {
  name: string
  measure: string
}

export interface Nutrition {
  calories: number
  protein: number // grams
  carbs: number // grams
  fat: number // grams
}

export interface Meal {
  id: string
  name: string
  category: string
  area: string
  thumbnail: string
  instructions: string
  youtube: string
  tags: string[]
  source: string
  ingredients: Ingredient[]
}

export interface MealSummary {
  id: string
  name: string
  thumbnail: string
  category?: string
  area?: string
  instructions?: string
}

export interface Product {
  id: string // barcode
  name: string
  brand: string
  image: string
  category: string
  nutriScore: string // a | b | c | d | e | unknown
  quantity: string
  nutrition: Nutrition // per serving / 100g
}

export type FoodSourceType = "meal" | "product"

export interface FoodLogEntry {
  id: string // unique entry id
  refId: string // meal id or product barcode
  name: string
  image: string
  type: FoodSourceType
  date: string // YYYY-MM-DD
  loggedAt: number // timestamp
  nutrition: Nutrition
}

// Recommended daily goals
export const DAILY_GOALS: Nutrition = {
  calories: 2000,
  protein: 50,
  carbs: 250,
  fat: 70,
}
