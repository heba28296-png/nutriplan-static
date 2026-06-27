import type { Ingredient, Nutrition } from "./types"

// Per-100g macros for common ingredient keywords: [calories, protein, carbs, fat]
const NUTRITION_DB: Record<string, [number, number, number, number]> = {
  chicken: [165, 31, 0, 3.6],
  beef: [250, 26, 0, 15],
  pork: [242, 27, 0, 14],
  lamb: [294, 25, 0, 21],
  fish: [206, 22, 0, 12],
  salmon: [208, 20, 0, 13],
  tuna: [132, 28, 0, 1],
  shrimp: [99, 24, 0, 0.3],
  prawn: [99, 24, 0, 0.3],
  egg: [155, 13, 1.1, 11],
  bacon: [541, 37, 1.4, 42],
  sausage: [301, 18, 2, 25],
  rice: [130, 2.7, 28, 0.3],
  pasta: [157, 5.8, 31, 0.9],
  noodle: [138, 4.5, 25, 2],
  bread: [265, 9, 49, 3.2],
  flour: [364, 10, 76, 1],
  potato: [77, 2, 17, 0.1],
  oats: [389, 17, 66, 7],
  sugar: [387, 0, 100, 0],
  honey: [304, 0.3, 82, 0],
  butter: [717, 0.9, 0.1, 81],
  oil: [884, 0, 0, 100],
  "olive oil": [884, 0, 0, 100],
  cheese: [402, 25, 1.3, 33],
  parmesan: [431, 38, 4, 29],
  milk: [42, 3.4, 5, 1],
  cream: [340, 2.1, 2.8, 36],
  yogurt: [59, 10, 3.6, 0.4],
  yoghurt: [59, 10, 3.6, 0.4],
  onion: [40, 1.1, 9, 0.1],
  garlic: [149, 6.4, 33, 0.5],
  tomato: [18, 0.9, 3.9, 0.2],
  carrot: [41, 0.9, 10, 0.2],
  pepper: [40, 1.9, 9, 0.3],
  chilli: [40, 1.9, 9, 0.3],
  spinach: [23, 2.9, 3.6, 0.4],
  mushroom: [22, 3.1, 3.3, 0.3],
  beans: [127, 9, 23, 0.5],
  lentil: [116, 9, 20, 0.4],
  chickpea: [164, 9, 27, 2.6],
  ginger: [80, 1.8, 18, 0.8],
  coriander: [23, 2.1, 3.7, 0.5],
  cumin: [375, 18, 44, 22],
  turmeric: [312, 10, 67, 3],
  salt: [0, 0, 0, 0],
  water: [0, 0, 0, 0],
  stock: [4, 0.3, 0.4, 0.1],
  wine: [83, 0.1, 2.6, 0],
  vinegar: [18, 0, 0.9, 0],
  soy: [53, 8, 5, 0.6],
  nut: [607, 21, 20, 54],
  almond: [579, 21, 22, 50],
  chocolate: [546, 4.9, 61, 31],
  apple: [52, 0.3, 14, 0.2],
  banana: [89, 1.1, 23, 0.3],
  lemon: [29, 1.1, 9, 0.3],
  lime: [30, 0.7, 11, 0.2],
  corn: [86, 3.2, 19, 1.2],
  pea: [81, 5.4, 14, 0.4],
  coconut: [354, 3.3, 15, 33],
}

const DEFAULT_PER_100G: [number, number, number, number] = [70, 2, 10, 2]

// Rough conversion of common measures to grams
function measureToGrams(measure: string): number {
  if (!measure) return 60
  const m = measure.toLowerCase().trim()
  const numMatch = m.match(/(\d+(\.\d+)?)\s*(\/\s*\d+)?/)
  let qty = 1
  if (numMatch) {
    qty = parseFloat(numMatch[1])
    // handle simple fractions like "1/2"
    const frac = m.match(/(\d+)\s*\/\s*(\d+)/)
    if (frac) qty = parseInt(frac[1]) / parseInt(frac[2])
  }
  if (m.includes("kg")) return qty * 1000
  if (m.includes("lb")) return qty * 453
  if (m.includes("oz")) return qty * 28
  if (m.includes("g")) return qty || 60
  if (m.includes("cup")) return qty * 200
  if (m.includes("tbsp") || m.includes("tablespoon")) return qty * 15
  if (m.includes("tsp") || m.includes("teaspoon")) return qty * 5
  if (m.includes("ml") || m.includes("l ")) return qty * 100
  if (m.includes("pinch") || m.includes("dash")) return 2
  if (m.includes("clove")) return qty * 5
  if (m.includes("slice")) return qty * 25
  // bare numbers usually mean "pieces"
  return (qty || 1) * 60
}

function lookupIngredient(name: string): [number, number, number, number] {
  const n = name.toLowerCase()
  for (const key of Object.keys(NUTRITION_DB)) {
    if (n.includes(key)) return NUTRITION_DB[key]
  }
  return DEFAULT_PER_100G
}

/**
 * NutritionCalculator estimates the nutrition facts for a recipe based on
 * its ingredient list and measures. (OOP utility class)
 */
export class NutritionCalculator {
  static fromIngredients(ingredients: Ingredient[], servings = 1): Nutrition {
    const total: Nutrition = { calories: 0, protein: 0, carbs: 0, fat: 0 }

    for (const ing of ingredients) {
      const grams = measureToGrams(ing.measure)
      const [cal, pro, carb, fat] = lookupIngredient(ing.name)
      const factor = grams / 100
      total.calories += cal * factor
      total.protein += pro * factor
      total.carbs += carb * factor
      total.fat += fat * factor
    }

    const s = servings > 0 ? servings : 1
    return {
      calories: Math.round(total.calories / s),
      protein: Math.round(total.protein / s),
      carbs: Math.round(total.carbs / s),
      fat: Math.round(total.fat / s),
    }
  }

  static add(a: Nutrition, b: Nutrition): Nutrition {
    return {
      calories: a.calories + b.calories,
      protein: a.protein + b.protein,
      carbs: a.carbs + b.carbs,
      fat: a.fat + b.fat,
    }
  }

  static empty(): Nutrition {
    return { calories: 0, protein: 0, carbs: 0, fat: 0 }
  }
}
