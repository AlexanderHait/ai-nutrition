import { describe, expect, it } from "vitest";
import { macroSummary, mealSessions, printedNumber, type Meal } from "@/lib/data";
import { mealQuality } from "@/lib/meal-quality";

const meal: Meal = {
  id: 1, chat_id: 7, dish: "Пюре", grams: 150, kcal: 150, prot: 2.7, fat: 5.31, carb: 23.58,
  deleted: false, eaten_at: "2026-12-04T12:00:00Z", eaten_day: "2026-12-04",
};
function imported(id: number, section: number): Meal {
  return {...meal, id, nutrition_source: "fatsecret", weight_source: "fatsecret", fatsecret_entry: {
    section_id: `42:${section}`, section_index: section, section_name: section === 1 ? "Обед" : "Перекус/Другое",
    portion: "150 г", printed_total: {kcal: null, prot: null, fat: null, carb: null},
  }};
}
describe("Импорт дневника FatSecret", () => {
  it("сохраняет границы приема даже при одном времени записи и перемежающихся строках", () => {
    const rows = [imported(3,1), imported(2,2), imported(1,1), {...meal,id:4}];
    const groups = mealSessions(rows);
    expect(groups.map(g=>g.meals.map(m=>m.id))).toEqual([[1,3],[2],[4]]);
    expect(groups[0].total.kcal).toBe(300);
  });
  it("сохраняет старую группировку обычных записей", () => {
    expect(mealSessions([meal,{...meal,id:2}])).toHaveLength(1);
  });
  it("различает пропуск, ноль и число на скрине", () => {
    expect(printedNumber(null)).toBe("—");
    expect(printedNumber(0)).toBe("0");
    expect(macroSummary([{...meal, prot:null}])).toBe("Б — · Ж 5,31 · У 23,58");
  });
  it("принимает указанную порцию в штуках и отмечает неполные БЖУ", () => {
    const egg = {...imported(1,1), dish:"Яйцо", grams:null, kcal:155, prot:10.85, fat:11.75, carb:.74};
    expect(mealQuality(egg).level).toBe("ok");
    expect(mealQuality({...egg,prot:null}).reasons).toContain("Часть БЖУ не видна на скрине");
  });
});
