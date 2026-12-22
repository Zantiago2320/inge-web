import { describe, expect, it } from "vitest";
import { addDays, countMoods, fillDays, registrationStreaks } from "./statsUtils.js";

const logged = (...dates) => dates.map((entryDate) => ({ entryDate }));

describe("registration streaks", () => {
  it("counts consecutive days up to today", () => {
    const entries = logged("2026-03-01", "2026-02-28", "2026-02-27");
    expect(registrationStreaks(entries, "2026-03-01")).toEqual({ current: 3, best: 3, loggedToday: true });
  });

  it("keeps the streak until yesterday when today has no entry", () => {
    const entries = logged("2026-03-09", "2026-03-08");
    expect(registrationStreaks(entries, "2026-03-10")).toEqual({ current: 2, best: 2, loggedToday: false });
  });

  it("restarts after a gap, remembers the longest streak and ignores future dates", () => {
    const entries = logged("2026-03-20", "2026-03-10", "2026-03-05", "2026-03-04", "2026-03-03");
    expect(registrationStreaks(entries, "2026-03-10")).toEqual({ current: 1, best: 3, loggedToday: true });
  });

  it("is zero without entries", () => {
    expect(registrationStreaks([], "2026-03-10")).toEqual({ current: 0, best: 0, loggedToday: false });
  });
});

describe("period data", () => {
  it("fills days without entries and keeps a logged zero", () => {
    const days = fillDays({
      from: "2026-02-27",
      to: "2026-03-01",
      daily: [{ date: "2026-02-28", sleepHours: 7.5, waterGlasses: 0 }]
    });
    expect(days).toEqual([
      { date: "2026-02-27", sleep: null, water: null },
      { date: "2026-02-28", sleep: 7.5, water: 0 },
      { date: "2026-03-01", sleep: null, water: null }
    ]);
  });

  it("counts moods only inside the period", () => {
    const entries = [
      { entryDate: "2026-03-01", mood: "Bien" },
      { entryDate: "2026-03-02", mood: "Cansado" },
      { entryDate: "2026-03-03", mood: "Bien" },
      { entryDate: "2026-03-04", mood: null },
      { entryDate: "2026-02-01", mood: "Cansado" }
    ];
    expect(countMoods(entries, { from: "2026-03-01", to: "2026-03-07" }))
      .toEqual({ moods: [["Bien", 2], ["Cansado", 1]], withoutMood: 1 });
  });

  it("adds days across a year boundary", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});
