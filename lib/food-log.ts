import type { FoodLogEntry, Nutrition } from "./types"
import { NutritionCalculator } from "./nutrition"

const STORAGE_KEY = "nutriplan_food_log"
export const FOOD_LOG_EVENT = "nutriplan:foodlog-changed"

export function todayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10)
}

/**
 * FoodLogManager — persists logged food to localStorage. (OOP class)
 * All data is stored client-side per the exam requirements.
 */
export class FoodLogManager {
  private static read(): FoodLogEntry[] {
    if (typeof window === "undefined") return []
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      return raw ? (JSON.parse(raw) as FoodLogEntry[]) : []
    } catch {
      return []
    }
  }

  private static write(entries: FoodLogEntry[]): void {
    if (typeof window === "undefined") return
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
    window.dispatchEvent(new Event(FOOD_LOG_EVENT))
  }

  static getAll(): FoodLogEntry[] {
    return this.read()
  }

  static getByDate(date = todayKey()): FoodLogEntry[] {
    return this.read().filter((e) => e.date === date)
  }

  static add(entry: Omit<FoodLogEntry, "id" | "loggedAt" | "date"> & { date?: string }): FoodLogEntry {
    const entries = this.read()
    const full: FoodLogEntry = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date: entry.date || todayKey(),
      loggedAt: Date.now(),
    }
    entries.push(full)
    this.write(entries)
    return full
  }

  static remove(id: string): void {
    this.write(this.read().filter((e) => e.id !== id))
  }

  static clearDate(date = todayKey()): void {
    this.write(this.read().filter((e) => e.date !== date))
  }

  static totalsForDate(date = todayKey()): Nutrition {
    return this.getByDate(date).reduce(
      (acc, e) => NutritionCalculator.add(acc, e.nutrition),
      NutritionCalculator.empty(),
    )
  }

  /** Returns totals per day for the 7 days ending today (Sat..Fri order like the design). */
  static weeklyOverview(): { date: string; label: string; day: number; calories: number; items: number }[] {
    const result: { date: string; label: string; day: number; calories: number; items: number }[] = []
    const now = new Date()
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(now.getDate() - i)
      const key = todayKey(d)
      const entries = this.getByDate(key)
      result.push({
        date: key,
        label: d.toLocaleDateString("en-US", { weekday: "short" }),
        day: d.getDate(),
        calories: entries.reduce((s, e) => s + e.nutrition.calories, 0),
        items: entries.length,
      })
    }
    return result
  }
}
