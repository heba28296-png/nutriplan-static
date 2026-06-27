import type { Product } from "./types"

const BASE = "https://world.openfoodfacts.org"

/* eslint-disable @typescript-eslint/no-explicit-any */

function num(v: any): number {
  const n = parseFloat(v)
  return isNaN(n) ? 0 : Math.round(n)
}

function mapProduct(raw: any): Product | null {
  if (!raw) return null
  const n = raw.nutriments || {}
  return {
    id: raw.code || raw.id || "",
    name: raw.product_name || raw.product_name_en || raw.generic_name || "Unknown product",
    brand: raw.brands || "",
    image: raw.image_front_url || raw.image_url || "",
    category: (raw.categories || "").split(",")[0]?.trim() || "",
    nutriScore: (raw.nutriscore_grade || raw.nutrition_grade_fr || "unknown").toLowerCase(),
    quantity: raw.quantity || "",
    nutrition: {
      calories: num(n["energy-kcal_100g"] ?? n["energy-kcal"]),
      protein: num(n.proteins_100g ?? n.proteins),
      carbs: num(n.carbohydrates_100g ?? n.carbohydrates),
      fat: num(n.fat_100g ?? n.fat),
    },
  }
}

/**
 * ProductService — wraps the OpenFoodFacts API. (OOP service class)
 */
export class ProductService {
  static async searchByName(name: string): Promise<Product[]> {
    const url = `${BASE}/cgi/search.pl?search_terms=${encodeURIComponent(
      name,
    )}&search_simple=1&action=process&json=1&page_size=24&fields=code,product_name,product_name_en,generic_name,brands,image_front_url,image_url,categories,nutriscore_grade,nutrition_grade_fr,quantity,nutriments`
    const res = await fetch(url)
    const data = await res.json()
    return (data.products || [])
      .map(mapProduct)
      .filter((p: Product | null): p is Product => !!p && !!p.name && p.name !== "Unknown product")
  }

  static async lookupByBarcode(barcode: string): Promise<Product | null> {
    const res = await fetch(`${BASE}/api/v0/product/${encodeURIComponent(barcode)}.json`)
    const data = await res.json()
    if (data.status !== 1) return null
    return mapProduct(data.product)
  }
}
