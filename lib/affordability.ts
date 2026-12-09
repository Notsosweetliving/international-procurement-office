import type { Region } from "./site.ts";

export type Frequency = "weekly" | "monthly" | "annually";
export type MoneyEntry = { amount: string; frequency: Frequency };
export type PersonalCircumstances = {
  householdSize: string;
  dependants: string;
  employment: string;
  housing: string;
};
export type Assessment = {
  personal: PersonalCircumstances;
  income: Record<string, MoneyEntry>;
  essentials: Record<string, MoneyEntry>;
  commitments: Record<string, MoneyEntry>;
  contingency: MoneyEntry;
};

export const incomeFields = [
  ["employment", "Employment income after tax"], ["selfEmployment", "Self-employment income"],
  ["assistance", "Benefits or government assistance"], ["pension", "Pension income"],
  ["household", "Household contributions"], ["other", "Other regular income"],
] as const;

export const essentialFields = (region: Region) => [
  ["housing", "Rent or mortgage"], ["localTax", region === "uk" ? "Council Tax or rates" : "Property tax or housing charges"],
  ["electricity", "Electricity"], ["heating", "Gas and heating"], ["water", "Water"],
  ["food", "Food and groceries"], ["communications", "Telephone and internet"],
  ["transport", "Transport"], ["insurance", "Insurance"], ["healthcare", "Healthcare"],
  ["childcare", "Childcare"], ["clothing", "Clothing"], ["education", "Education"],
  ["otherEssential", "Other essential expenditure"],
] as const;

export const commitmentFields = [
  ["priority", "Priority debt repayments"], ["arrangements", "Existing repayment arrangements"],
  ["loans", "Personal loans"], ["cards", "Credit cards"], ["vehicle", "Vehicle finance"],
  ["otherCommitments", "Other financial commitments"],
] as const;

const emptyEntry = (): MoneyEntry => ({ amount: "", frequency: "monthly" });
export function emptyAssessment(): Assessment {
  return {
    personal: { householdSize: "1", dependants: "0", employment: "prefer-not-to-say", housing: "prefer-not-to-say" },
    income: Object.fromEntries(incomeFields.map(([key]) => [key, emptyEntry()])),
    essentials: Object.fromEntries(essentialFields("uk").map(([key]) => [key, emptyEntry()])),
    commitments: Object.fromEntries(commitmentFields.map(([key]) => [key, emptyEntry()])),
    contingency: emptyEntry(),
  };
}

export function validMoney(value: string) {
  if (value.trim() === "") return true;
  if (!/^(?:0|[1-9]\d{0,7})(?:\.\d{1,2})?$/.test(value.trim())) return false;
  return Number(value) <= 99_999_999.99;
}

export function monthlyCents(entry: MoneyEntry): number {
  if (!validMoney(entry.amount)) throw new Error("Enter a non-negative amount with at most two decimal places.");
  const cents = Math.round(Number(entry.amount || 0) * 100);
  if (entry.frequency === "monthly") return cents;
  if (entry.frequency === "weekly") return Math.round(cents * 52 / 12);
  if (entry.frequency === "annually") return Math.round(cents / 12);
  throw new Error("Select a valid income frequency.");
}

const sum = (entries: Record<string, MoneyEntry>) => Object.values(entries).reduce((total, entry) => total + monthlyCents(entry), 0);
export function calculateAssessment(assessment: Assessment) {
  const income = sum(assessment.income);
  const essentials = sum(assessment.essentials);
  const commitments = sum(assessment.commitments);
  const contingency = monthlyCents(assessment.contingency);
  const disposable = income - essentials - commitments;
  const capacity = Math.max(0, disposable - contingency);
  return { income: income / 100, essentials: essentials / 100, commitments: commitments / 100, disposable: disposable / 100, contingency: contingency / 100, capacity: capacity / 100 };
}

export function validCircumstances(personal: PersonalCircumstances) {
  const household = Number(personal.householdSize), dependants = Number(personal.dependants);
  return Number.isInteger(household) && household >= 1 && household <= 30 &&
    Number.isInteger(dependants) && dependants >= 0 && dependants <= 30 && dependants < household &&
    ["employed", "self-employed", "unemployed", "retired", "student", "other", "prefer-not-to-say"].includes(personal.employment) &&
    ["rent", "mortgage", "own", "other", "prefer-not-to-say"].includes(personal.housing);
}
