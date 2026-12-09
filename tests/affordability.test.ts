import assert from "node:assert/strict";
import test from "node:test";
import { calculateAssessment, emptyAssessment, monthlyCents, validCircumstances, validMoney } from "../lib/affordability.ts";
import { money, href, isRegion } from "../lib/site.ts";

test("weekly and annual income convert to monthly cents", () => {
  assert.equal(monthlyCents({ amount: "100", frequency: "weekly" }), 43333);
  assert.equal(monthlyCents({ amount: "1200", frequency: "annually" }), 10000);
  assert.equal(monthlyCents({ amount: "100.50", frequency: "monthly" }), 10050);
});

test("positive, zero and negative disposable income never yield unaffordable capacity", () => {
  const assessment = emptyAssessment();
  assessment.income.employment.amount = "2000";
  assessment.essentials.housing.amount = "1200";
  assessment.commitments.loans.amount = "300";
  assessment.contingency.amount = "100";
  assert.deepEqual(calculateAssessment(assessment), { income: 2000, essentials: 1200, commitments: 300, disposable: 500, contingency: 100, capacity: 400 });
  assessment.essentials.housing.amount = "1600";
  assert.equal(calculateAssessment(assessment).capacity, 0);
  assessment.essentials.housing.amount = "1800";
  assert.equal(calculateAssessment(assessment).disposable, -100);
  assert.equal(calculateAssessment(assessment).capacity, 0);
});

test("amounts and circumstances reject malformed or excessive input", () => {
  for (const value of ["-1", "1.234", "Infinity", "1e9", "100,000", "999999999"]) assert.equal(validMoney(value), false);
  assert.equal(validMoney("99.99"), true);
  assert.throws(() => monthlyCents({ amount: "-10", frequency: "monthly" }));
  assert.throws(() => monthlyCents({ amount: "10", frequency: "daily" as never }));
  const personal = emptyAssessment().personal;
  assert.equal(validCircumstances(personal), true);
  assert.equal(validCircumstances({ ...personal, dependants: "2" }), false);
});

test("regional routes and currency are explicit", () => {
  assert.equal(money(1250, "uk"), "£1,250.00");
  assert.equal(money(1250, "us"), "$1,250.00");
  assert.equal(href("us", "affordability-checker"), "/us/affordability-checker");
  assert.equal(isRegion("ca"), false);
});
