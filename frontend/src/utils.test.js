import { describe, expect, it } from "vitest";
import { groupFoods, summarizeWeek } from "./utils.js";

describe("weekly summary", () => {
  it("includes the last seven calendar days and computes averages only from those entries", () => {
    const result = summarizeWeek([
      { entryDate: "2026-04-06", sleepHours: 9, waterGlasses: 8 },
      { entryDate: "2026-04-12", sleepHours: 7, waterGlasses: 4 },
      { entryDate: "2026-04-05", sleepHours: 5, waterGlasses: 2 }
    ], new Date(2026, 3, 12, 12));

    expect(result.count).toBe(2);
    expect(result.averageSleep).toBe(8);
    expect(result.averageWater).toBe(6);
  });

  it("groups food items by their catalog category", () => {
    const grouped = groupFoods([
      { id: 1, foodGroup: "Fruta", name: "Manzana" },
      { id: 2, foodGroup: "Verdura", name: "Zanahoria" },
      { id: 3, foodGroup: "Fruta", name: "Pera" }
    ]);

    expect(grouped.get("Fruta").map((food) => food.name)).toEqual(["Manzana", "Pera"]);
    expect(grouped.get("Verdura")).toHaveLength(1);
  });
});
