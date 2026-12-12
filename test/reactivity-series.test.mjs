import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const R = require("../lib.js");

test("where each metal sits in the series", () => {
  assert.ok(R.position("K") < R.position("Na"));
  assert.ok(R.position("Zn") < R.position("Fe"), "zinc is above iron");
  assert.ok(R.position("Fe") < R.position("Cu"));
  assert.ok(R.position("Cu") < R.position("Ag"));
  assert.equal(R.position("H"), 8, "hydrogen sits between lead and copper");
  assert.throws(() => R.position("Xx"), /مش في سلسلة/);
});

test("which metal displaces which", () => {
  assert.equal(R.displaces("Zn", "Cu"), true);
  assert.equal(R.displaces("Cu", "Zn"), false, "copper cannot push zinc out");
  assert.equal(R.displaces("Mg", "Fe"), true);
  assert.equal(R.displaces("Ag", "Cu"), false);
  assert.equal(R.displaces("k", "na"), true, "the symbols are read in either case");
  assert.throws(() => R.displaces("Cu", "Cu"), /نفس المعدن/);
});

test("which metals react with a dilute acid", () => {
  assert.equal(R.reactsWithAcid("Zn"), true);
  assert.equal(R.reactsWithAcid("Mg"), true);
  assert.equal(R.reactsWithAcid("Cu"), false);
  assert.equal(R.reactsWithAcid("Ag"), false);
  assert.equal(R.reactsWithAcid("H"), false, "hydrogen does not displace itself");
});

test("the salt a pair of ions makes", () => {
  assert.equal(R.saltFormula("Zn", 2, "SO4", -2), "ZnSO4");
  assert.equal(R.saltFormula("Na", 1, "SO4", -2), "Na2SO4");
  assert.equal(R.saltFormula("Al", 3, "NO3", -1), "Al(NO3)3");
  assert.equal(R.saltFormula("Mg", 2, "Cl", -1), "MgCl2");
});

test("the displacement reaction, in symbols and in words", () => {
  const zinc = R.displacement("Zn", "CuSO4");
  assert.equal(zinc.happens, true);
  assert.equal(zinc.newSalt, "ZnSO4");
  assert.equal(zinc.displaced, "Cu");
  assert.equal(zinc.equation, "Zn + CuSO4 → ZnSO4 + Cu");
  assert.match(zinc.text, /زنك/);
  const copper = R.displacement("Cu", "ZnSO4");
  assert.equal(copper.happens, false);
  assert.equal(copper.newSalt, undefined);
  assert.match(copper.text, /مفيش تفاعل/);
  const silver = R.displacement("Cu", "AgNO3");
  assert.equal(silver.happens, true);
  assert.equal(silver.equation, "Cu + AgNO3 → Cu(NO3)2 + Ag");
  const aluminium = R.displacement("Al", "CuSO4");
  assert.equal(aluminium.equation, "Al + CuSO4 → Al2(SO4)3 + Cu", "aluminium three needs two sulfates");
  assert.throws(() => R.displacement("Zn", "KNO3"), /مش في الجدول/);
});

test("who can displace a given metal", () => {
  const forCopper = R.metalsThatDisplace("Cu");
  assert.ok(forCopper.indexOf("Zn") >= 0);
  assert.ok(forCopper.indexOf("Fe") >= 0);
  assert.ok(forCopper.indexOf("Ag") < 0, "silver is below copper");
  assert.ok(forCopper.indexOf("H") < 0, "hydrogen is in the series but is not a metal you add to a solution");
  assert.equal(R.metalsThatDisplace("K").length, 0, "nothing displaces potassium");
});

test("the file defines the global the page calls, with no module in sight", () => {
  const source = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const context = vm.createContext({});
  vm.runInContext(source, context);
  assert.equal(typeof context.ReactivitySeries, "object");
  assert.equal(context.ReactivitySeries.displacement("Zn", "CuSO4").equation, "Zn + CuSO4 → ZnSO4 + Cu");
});