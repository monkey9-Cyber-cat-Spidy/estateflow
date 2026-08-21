import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Calculator, TrendingDown, TrendingUp } from "lucide-react";
import { useState } from "react";

const TERM_OPTIONS = [
  { value: "30", label: "30 Year Fixed" },
  { value: "15", label: "15 Year Fixed" },
];

function formatMoney(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function calcResults(
  annualIncome: number,
  monthlyDebts: number,
  downPayment: number,
  interestRate: number,
  termYears: number,
) {
  const monthlyIncome = annualIncome / 12;
  const maxDTI = 0.43;
  const maxHousingPayment = monthlyIncome * maxDTI - monthlyDebts;
  if (maxHousingPayment <= 0) return null;

  const r = interestRate / 100 / 12;
  const n = termYears * 12;
  const maxLoan =
    r === 0
      ? maxHousingPayment * n
      : (maxHousingPayment * ((1 + r) ** n - 1)) / (r * (1 + r) ** n);

  const maxHomePrice = maxLoan + downPayment;
  const loanAmount = maxHomePrice - downPayment;
  const monthlyPayment =
    r === 0
      ? loanAmount / n
      : (loanAmount * r * (1 + r) ** n) / ((1 + r) ** n - 1);

  const totalMonthlyObligations = monthlyPayment + monthlyDebts;
  const dti =
    monthlyIncome > 0 ? (totalMonthlyObligations / monthlyIncome) * 100 : 0;

  return { maxHomePrice, monthlyPayment, dti };
}

type DTIStatus = "good" | "caution" | "high";
function getDTIStatus(dti: number): DTIStatus {
  if (dti <= 28) return "good";
  if (dti <= 43) return "caution";
  return "high";
}

export default function AffordabilityCalculatorPage() {
  // Use individual controlled inputs with React state inline
  const [income, setIncome] = useState("120000");
  const [debts, setDebts] = useState("500");
  const [downPayment, setDownPayment] = useState("60000");
  const [rate, setRate] = useState(7);
  const [term, setTerm] = useState("30");

  const annualIncome = Number.parseFloat(income) || 0;
  const monthlyDebts = Number.parseFloat(debts) || 0;
  const down = Number.parseFloat(downPayment) || 0;
  const results = calcResults(
    annualIncome,
    monthlyDebts,
    down,
    rate,
    Number(term),
  );

  const dtiStatus = results ? getDTIStatus(results.dti) : "good";
  const dtiConfig = {
    good: {
      label: "Excellent",
      colorClass: "text-success",
      iconColorClass: "text-success",
      barClass: "bg-success",
    },
    caution: {
      label: "Acceptable",
      colorClass: "text-warning",
      iconColorClass: "text-warning",
      barClass: "bg-warning",
    },
    high: {
      label: "High — reduce debts",
      colorClass: "text-destructive",
      iconColorClass: "text-destructive",
      barClass: "bg-destructive",
    },
  }[dtiStatus];

  return (
    <div className="space-y-8 pt-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Affordability Calculator
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Find out how much home you can afford. Results update as you type.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Form */}
        <div className="bg-card border border-border rounded-xl p-6 card-shadow space-y-6">
          <h2 className="font-semibold text-foreground">Your Finances</h2>

          <div className="space-y-2">
            <Label htmlFor="aff-income">Annual Income</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                $
              </span>
              <Input
                id="aff-income"
                type="number"
                min="0"
                placeholder="120000"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                className="pl-7"
                data-ocid="affordability.income.input"
              />
            </div>
            {annualIncome > 0 && (
              <p className="text-xs text-muted-foreground">
                {formatMoney(annualIncome / 12)}/month gross
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="aff-debts">Monthly Debts</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                $
              </span>
              <Input
                id="aff-debts"
                type="number"
                min="0"
                placeholder="500"
                value={debts}
                onChange={(e) => setDebts(e.target.value)}
                className="pl-7"
                data-ocid="affordability.debts.input"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Car loans, student loans, credit cards, etc.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="aff-down">Down Payment</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                $
              </span>
              <Input
                id="aff-down"
                type="number"
                min="0"
                placeholder="60000"
                value={downPayment}
                onChange={(e) => setDownPayment(e.target.value)}
                className="pl-7"
                data-ocid="affordability.down_payment.input"
              />
            </div>
            {annualIncome > 0 && down > 0 && (
              <p className="text-xs text-muted-foreground">
                {Math.round((down / annualIncome) * 100)}% of annual income
              </p>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="aff-rate">Interest Rate</Label>
              <span className="text-sm font-semibold text-primary tabular-nums">
                {rate.toFixed(1)}%
              </span>
            </div>
            <Slider
              min={2}
              max={12}
              step={0.1}
              value={[rate]}
              onValueChange={([v]) => setRate(v)}
              data-ocid="affordability.rate.slider"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>2.0%</span>
              <span>12.0%</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="aff-term">Loan Term</Label>
            <Select value={term} onValueChange={setTerm}>
              <SelectTrigger
                id="aff-term"
                data-ocid="affordability.term.select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TERM_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results — fixed min-height prevents layout shift when results appear/update */}
        <div style={{ minHeight: "var(--calc-min-height)" }}>
          {results ? (
            <div className="space-y-4" data-ocid="affordability.results.panel">
              {/* Max Home Price */}
              <div className="bg-primary text-primary-foreground rounded-xl p-6 card-shadow">
                <p className="text-sm font-medium opacity-80 mb-1">
                  Maximum Home Price
                </p>
                <p className="text-4xl font-bold tracking-tight">
                  {formatMoney(Math.round(results.maxHomePrice))}
                </p>
                <p className="text-xs opacity-70 mt-1">
                  Based on 43% DTI limit · {rate.toFixed(1)}% rate · {term}yr
                  term
                </p>
              </div>

              {/* Monthly Payment */}
              <div className="bg-card border border-border rounded-xl p-5 card-shadow">
                <div className="flex items-center gap-2 mb-3">
                  <Calculator className="w-4 h-4 text-primary" />
                  <p className="text-sm font-semibold text-foreground">
                    Monthly Payment
                  </p>
                </div>
                <p className="text-2xl font-bold text-foreground">
                  {formatMoney(Math.round(results.monthlyPayment))}
                  <span className="text-sm font-normal text-muted-foreground">
                    /mo
                  </span>
                </p>
                <div className="mt-3 pt-3 border-t border-border grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                  <div>
                    <p>Loan Amount</p>
                    <p className="font-semibold text-foreground text-sm">
                      {formatMoney(Math.round(results.maxHomePrice - down))}
                    </p>
                  </div>
                  <div>
                    <p>Down Payment</p>
                    <p className="font-semibold text-foreground text-sm">
                      {formatMoney(Math.round(down))}
                    </p>
                  </div>
                </div>
              </div>

              {/* DTI Ratio */}
              <div className="bg-card border border-border rounded-xl p-5 card-shadow">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {dtiStatus === "good" ? (
                      <TrendingDown
                        className={`w-4 h-4 ${dtiConfig.iconColorClass}`}
                      />
                    ) : (
                      <TrendingUp
                        className={`w-4 h-4 ${dtiConfig.iconColorClass}`}
                      />
                    )}
                    <p className="text-sm font-semibold text-foreground">
                      Debt-to-Income Ratio
                    </p>
                  </div>
                  <span
                    className={`text-lg font-bold tabular-nums ${dtiConfig.colorClass}`}
                  >
                    {results.dti.toFixed(0)}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${dtiConfig.barClass}`}
                    style={{ width: `${Math.min(100, results.dti)}%` }}
                  />
                </div>
                <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                  <span>0%</span>
                  <span className={`font-medium ${dtiConfig.colorClass}`}>
                    {dtiConfig.label}
                  </span>
                  <span>50%+</span>
                </div>
                <p className="text-xs text-muted-foreground mt-3">
                  Lenders prefer DTI below 43%. Under 28% is ideal.
                </p>
              </div>

              <p className="text-xs text-muted-foreground text-center px-2">
                Estimates only. Contact a lender for exact qualification.
              </p>
            </div>
          ) : (
            <div
              className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground h-full flex flex-col items-center justify-center gap-3"
              data-ocid="affordability.empty_state"
            >
              <Calculator className="w-10 h-10 opacity-30" />
              <p className="text-sm">
                Your results will appear here as you fill in the form.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
