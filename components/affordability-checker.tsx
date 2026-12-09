"use client";
import Link from "next/link";
import { ArrowIcon } from "@/components/ui-icons";
import { useState } from "react";
import { calculateAssessment, commitmentFields, emptyAssessment, essentialFields, incomeFields, monthlyCents, validCircumstances, validMoney, type Assessment, type Frequency, type MoneyEntry } from "@/lib/affordability";
import { href, money, regionName, supportResources, type Region } from "@/lib/site";
import { Notice } from "./site-shell";

const steps = ["Your circumstances", "Monthly income", "Essential spending", "Financial commitments", "Your summary"];
const employmentChoices = [["prefer-not-to-say", "Prefer not to say"], ["employed", "Employed"], ["self-employed", "Self-employed"], ["unemployed", "Not currently employed"], ["retired", "Retired"], ["student", "Student"], ["other", "Other"]];
const housingChoices = [["prefer-not-to-say", "Prefer not to say"], ["rent", "Renting"], ["mortgage", "Paying a mortgage"], ["own", "Own outright"], ["other", "Other arrangement"]];

export function AffordabilityChecker({ region }: { region: Region }) {
  const [step, setStep] = useState(0);
  const [assessment, setAssessment] = useState<Assessment>(emptyAssessment);
  const [error, setError] = useState("");
  const updatePersonal = (key: keyof Assessment["personal"], value: string) => setAssessment((old) => ({ ...old, personal: { ...old.personal, [key]: value } }));
  const updateEntry = (group: "income" | "essentials" | "commitments", key: string, field: keyof MoneyEntry, value: string) => setAssessment((old) => ({ ...old, [group]: { ...old[group], [key]: { ...old[group][key], [field]: value } } }));
  const updateContingency = (field: keyof MoneyEntry, value: string) => setAssessment((old) => ({ ...old, contingency: { ...old.contingency, [field]: value } }));
  const moneyValid = (entries: Record<string, MoneyEntry>) => Object.values(entries).every((entry) => validMoney(entry.amount) && ["weekly", "monthly", "annually"].includes(entry.frequency));
  const next = () => {
    const valid = step === 0 ? validCircumstances(assessment.personal) : step === 1 ? moneyValid(assessment.income) : step === 2 ? moneyValid(assessment.essentials) : moneyValid(assessment.commitments) && validMoney(assessment.contingency.amount);
    if (!valid) { setError(step === 0 ? "Check household size and dependants. Dependants must be fewer than household members." : "Check the highlighted amounts. Use non-negative values with at most two decimal places."); return; }
    setError(""); setStep((current) => Math.min(current + 1, 4));
  };
  const result = step === 4 ? calculateAssessment(assessment) : null;
  const restart = () => { setAssessment(emptyAssessment()); setStep(0); setError(""); };
  const download = () => {
    if (!result) return;
    const lines = ["IPO Group — indicative monthly budget summary", `Region: ${regionName(region)}`, `Income: ${money(result.income, region)}`, `Essential expenditure: ${money(result.essentials, region)}`, `Existing commitments: ${money(result.commitments, region)}`, `Disposable income before contingency: ${money(result.disposable, region)}`, `Contingency: ${money(result.contingency, region)}`, `Indicative available capacity: ${money(result.capacity, region)}`, "", "This is an indicative budgeting estimate, not a binding repayment arrangement or personalized financial advice."];
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = `ipo-budget-summary-${region}.txt`; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <div className="checker-shell">
    <div className="checker-intro"><span className="eyebrow">FREE BUDGETING TOOL</span><h1>Affordability checker</h1><p>Build a clearer picture of your monthly finances. This assessment stays in your browser and does not require an account.</p></div>
    <Notice><strong>Your privacy comes first.</strong> Entries remain in this page&apos;s memory. We do not submit, save, log or share your financial answers. Closing or refreshing the page clears them.</Notice>
    <div className="checker-layout"><aside className="step-list" aria-label="Assessment steps">{steps.map((label, index) => <div key={label} className={index === step ? "step-item active" : index < step ? "step-item complete" : "step-item"}><span>{index + 1}</span><div><small>STEP {index + 1}</small><strong>{label}</strong></div></div>)}</aside>
    <section className="checker-card" aria-labelledby="current-step"><div className="checker-card-head"><span className="eyebrow">STEP {step + 1} OF 5</span><h2 id="current-step">{steps[step]}</h2></div>
      {step === 0 ? <div className="field-grid"><label>Country<select value={region} onChange={(event) => window.location.assign(href(event.target.value as Region, "affordability-checker"))}><option value="uk">United Kingdom</option><option value="us">United States</option></select></label><label>People in your household<input type="number" min="1" max="30" step="1" value={assessment.personal.householdSize} onChange={(event) => updatePersonal("householdSize", event.target.value)} /></label><label>Dependants<input type="number" min="0" max="30" step="1" value={assessment.personal.dependants} onChange={(event) => updatePersonal("dependants", event.target.value)} /></label><label>Employment status<select value={assessment.personal.employment} onChange={(event) => updatePersonal("employment", event.target.value)}>{employmentChoices.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label>Housing situation<select value={assessment.personal.housing} onChange={(event) => updatePersonal("housing", event.target.value)}>{housingChoices.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div> : null}
      {step === 1 ? <><p className="step-help">Enter take-home amounts. Weekly values are multiplied by 52 and divided by 12; annual values are divided by 12.</p><MoneyRows fields={incomeFields} entries={assessment.income} region={region} onChange={(key, field, value) => updateEntry("income", key, field, value)} /><div className="live-total">Monthly income so far <strong>{money(Object.values(assessment.income).reduce((sum, entry) => sum + (validMoney(entry.amount) ? monthlyCents(entry) : 0), 0) / 100, region)}</strong></div></> : null}
      {step === 2 ? <><p className="step-help">Include essentials once. Put debt repayments on the next step so they are not counted twice.</p><MoneyRows fields={essentialFields(region)} entries={assessment.essentials} region={region} onChange={(key, field, value) => updateEntry("essentials", key, field, value)} /></> : null}
      {step === 3 ? <><p className="step-help">Only include commitments that are not already in essential spending. Set aside a separate emergency contingency below.</p><MoneyRows fields={commitmentFields} entries={assessment.commitments} region={region} onChange={(key, field, value) => updateEntry("commitments", key, field, value)} /><div className="contingency-row"><MoneyRow label="Emergency savings or contingency allowance" entry={assessment.contingency} region={region} onChange={(field, value) => updateContingency(field, value)} /></div></> : null}
      {result ? <Results region={region} result={result} onEdit={(index) => setStep(index)} onRestart={restart} onDownload={download} /> : null}
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      {step < 4 ? <div className="checker-actions">{step > 0 ? <button className="button button-outline" type="button" onClick={() => { setError(""); setStep(step - 1); }}>Back</button> : <span />}<button className="button button-navy" type="button" onClick={next}>{step === 3 ? "See my summary" : "Continue"} <ArrowIcon /></button></div> : null}
    </section></div>
    <p className="checker-disclaimer">The result is an indicative budgeting estimate. It is not a formal affordability decision, a binding repayment arrangement, or personalized regulated financial advice.</p>
  </div>;
}

function MoneyRows({ fields, entries, region, onChange }: { fields: readonly (readonly [string, string])[]; entries: Record<string, MoneyEntry>; region: Region; onChange: (key: string, field: keyof MoneyEntry, value: string) => void }) {
  return <div className="money-rows">{fields.map(([key, label]) => <MoneyRow key={key} label={label} entry={entries[key]} region={region} onChange={(field, value) => onChange(key, field, value)} />)}</div>;
}
function MoneyRow({ label, entry, region, onChange }: { label: string; entry: MoneyEntry; region: Region; onChange: (field: keyof MoneyEntry, value: string) => void }) {
  const invalid = !validMoney(entry.amount);
  return <div className="money-row"><label>{label}<div className="money-input"><span aria-hidden="true">{region === "uk" ? "£" : "$"}</span><input aria-label={`${label} amount`} inputMode="decimal" type="text" autoComplete="off" maxLength={14} placeholder="0.00" value={entry.amount} aria-invalid={invalid} onChange={(event) => onChange("amount", event.target.value)} /></div></label><label className="frequency-label">Frequency<select aria-label={`${label} frequency`} value={entry.frequency} onChange={(event) => onChange("frequency", event.target.value as Frequency)}><option value="monthly">Monthly</option><option value="weekly">Weekly</option><option value="annually">Annually</option></select></label></div>;
}

function Results({ region, result, onEdit, onRestart, onDownload }: { region: Region; result: ReturnType<typeof calculateAssessment>; onEdit: (index: number) => void; onRestart: () => void; onDownload: () => void }) {
  const values = [["Monthly income", result.income], ["Essential expenditure", result.essentials], ["Existing commitments", result.commitments], ["Disposable income", result.disposable], ["Your contingency", result.contingency], ["Indicative available capacity", result.capacity]] as const;
  const max = Math.max(result.income, result.essentials + result.commitments + result.contingency, 1);
  return <div className="results-panel" aria-live="polite"><Notice tone={result.disposable <= 0 || result.capacity <= 0 ? "amber" : "green"}>{result.capacity > 0 ? "Your budget shows a possible monthly surplus after your chosen contingency. This is not a recommendation to pay that amount." : "Your budget does not show spare capacity after essentials, commitments and contingency. Do not make a repayment you cannot afford."}</Notice><div className="summary-grid">{values.map(([label, amount]) => <div className={label === "Indicative available capacity" ? "summary-card featured" : "summary-card"} key={label}><span>{label}</span><strong>{money(amount, region)}</strong></div>)}</div><div className="budget-chart" role="img" aria-label={`Income ${money(result.income, region)}, essentials ${money(result.essentials, region)}, commitments ${money(result.commitments, region)}, contingency ${money(result.contingency, region)}`}><h3>Your monthly picture</h3>{[["Income", result.income], ["Essentials", result.essentials], ["Commitments", result.commitments], ["Contingency", result.contingency]].map(([label, amount]) => <div className="chart-row" key={label}><span>{label}</span><div className="chart-track"><i style={{ width: `${Math.min(100, Math.max(0, Number(amount) / max * 100))}%` }} /></div><b>{money(Number(amount), region)}</b></div>)}</div>{result.capacity <= 0 ? <div className="support-callout"><h3>Independent support is available</h3><p>If you are struggling with essential costs, consider speaking to an independent organisation before making a payment.</p>{supportResources[region].slice(0, 2).map((resource) => <a key={resource.name} href={resource.url} target="_blank" rel="noopener noreferrer">{resource.name} <ArrowIcon direction="up-right" /></a>)}</div> : null}<div className="result-actions"><button className="button button-outline" type="button" onClick={() => onEdit(0)}>Edit answers</button><button className="button button-outline" type="button" onClick={onRestart}>Start again</button><button className="button button-outline" type="button" onClick={() => window.print()}>Print summary</button><button className="button button-navy" type="button" onClick={onDownload}>Download summary</button></div><p className="results-footnote">This summary remains on this device only. It is not a payment proposal or agreement. <Link href={href(region, "financial-difficulties")}>Explore financial support.</Link></p></div>;
}
