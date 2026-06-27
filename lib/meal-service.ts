import type { Ingredient, Meal, MealSummary } from "./types"

const BASE = "https://www.themealdb.com/api/json/v1/1"

/* eslint-disable @typescript-eslint/no-explicit-any */

function parseIngredients(raw: any): Ingredient[] {
  const items: Ingredient[] = []
  for (let i = 1; i <= 20; i++) {
    const name = raw[`strIngredient${i}`]
    const measure = raw[`strMeasure${i}`]
    if (name && name.trim()) {
      items.push({ name: name.trim(), measure: (measure || "").trim() })
    }
  }
  return items
}

function mapMeal(raw: any): Meal {
  return {
    id: raw.idMeal,
    name: raw.strMeal,
    category: raw.strCategory || "",
    area: raw.strArea || "",
    thumbnail: raw.strMealThumb || "",
    instructions: raw.strInstructions || "",
    youtube: raw.strYoutube || "",
    tags: raw.strTags ? raw.strTags.split(",").map((t: string) => t.trim()) : [],
    source: raw.strSource || "",
    ingredients: parseIngredients(raw),
  }
}

function mapSummary(raw: any): MealSummary {
  return {
    id: raw.idMeal,
    name: raw.strMeal,
    thumbnail: raw.strMealThumb || "",
    category: raw.strCategory,
    area: raw.strArea,
    instructions: raw.strInstructions,
  }
}

/**
 * MealService — wraps TheMealDB API. (OOP service class)
 */
export class MealService {
  /** Returns ~25 meals for the home page browse list. */
  static async getAllMeals(): Promise<MealSummary[]> {
    const res = await fetch(`${BASE}/search.php?s=`)
    const data = await res.json()
    return (data.meals || []).map(mapSummary)
  }

  static async searchMeals(query: string): Promise<MealSummary[]> {
    const res = await fetch(`${BASE}/search.php?s=${encodeURIComponent(query)}`)
    const data = await res.json()
    return (data.meals || []).map(mapSummary)
  }

  static async getMealById(id: string): Promise<Meal | null> {
    const res = await fetch(`${BASE}/lookup.php?i=${encodeURIComponent(id)}`)
    const data = await res.json()
    if (!data.meals || !data.meals[0]) return null
    return mapMeal(data.meals[0])
  }

  static async getCategories(): Promise<string[]> {
    const res = await fetch(`${BASE}/list.php?c=list`)
    const data = await res.json()
    return (data.meals || []).map((m: any) => m.strCategory)
  }

  static async getAreas(): Promise<string[]> {
    const res = await fetch(`${BASE}/list.php?a=list`)
    const data = await res.json()
    return (data.meals || []).map((m: any) => m.strArea).filter(Boolean)
  }

  static async filterByCategory(category: string): Promise<MealSummary[]> {
    const res = await fetch(`${BASE}/filter.php?c=${encodeURIComponent(category)}`)
    const data = await res.json()
    return (data.meals || []).map(mapSummary)
  }

  static async filterByArea(area: string): Promise<MealSummary[]> {
    const res = await fetch(`${BASE}/filter.php?a=${encodeURIComponent(area)}`)
    const data = await res.json()
    return (data.meals || []).map(mapSummary)
  }
}
