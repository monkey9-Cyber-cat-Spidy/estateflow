import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BadgeCheck, Home, Info } from "lucide-react";
import { useState } from "react";
import type { CSSProperties } from "react";

const CREDIT_SCORE_OPTIONS = [
  { value: "excellent", label: "Excellent (740+)", minScore: 740, rateAdj: 0 },
  {
    value: "very_good",
    label: "Very Good (680–739)",
    minScore: 680,
    rateAdj: 0.005,
  },
  { value: "good", label: "Good (620–679)", minScore: 620, rateAdj: 0.01 },
  { value: "fair", label: "Fair (580–619)", minScore: 580, rateAdj: 0.02 },
  { value: "poor", label: "Poor (Below 580)", minScore: 0, rateAdj: 0.04 },
];

const BASE_RATE = 0.07;

interface LoanType {
  id: string;
  name: string;
  minScore: number;
  minDownPct: number;
  maxDTI: number;
  description: string;
}

const LOAN_TYPES: LoanType[] = [
  {
    id: "fha",
    name: "FHA Loan",
    minScore: 580,
    minDownPct: 3.5,
    maxDTI: 57,
    description: "Government-backed, lower down payment requirements.",
  },
  {
    id: "conventional",
    name: "Conventional",
    minScore: 620,
    minDownPct: 3,
    maxDTI: 45,
    description: "Standard loan, no mortgage insurance with 20% down.",
  },
  {
    id: "jumbo",
    name: "Jumbo Loan",
    minScore: 700,
    minDownPct: 10,
    maxDTI: 43,
    description: "For home prices above conforming loan limits (~$766K).",
  },
];

function formatMoney(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function calcMonthlyPayment(
  loanAmount: number,
  annualRate: number,
  termYears = 30,
): number {
  const r = annualRate / 12;
  const n = termYears * 12;
  if (r === 0) return loanAmount / n;
  return (loanAmount * r * (1 + r) ** n) / ((1 + r) ** n - 1);
}

export default function MortgageQualificationPage() {
  const [creditScore, setCreditScore] = useState("excellent");
  const [income, setIncome] = useState("120000");
  const [debts, setDebts] = useState("500");
  const [downPayment, setDownPayment] = useState("60000");
  const [homePrice, setHomePrice] = useState("500000");

  const annualIncome = Number.parseFloat(income) || 0;
  const monthlyDebts = Number.parseFloat(debts) || 0;
  const down = Number.parseFloat(downPayment) || 0;
  const price = Number.parseFloat(homePrice) || 0;
  const loanAmount = Math.max(0, price - down);

  const creditOpt =
    CREDIT_SCORE_OPTIONS.find((o) => o.value === creditScore) ??
    CREDIT_SCORE_OPTIONS[0];
  const effectiveRate = BASE_RATE + creditOpt.rateAdj;
  const monthlyPayment = calcMonthlyPayment(loanAmount, effectiveRate);
  const monthlyIncome = annualIncome / 12;
  const dti =
    monthlyIncome > 0
      ? ((monthlyPayment + monthlyDebts) / monthlyIncome) * 100
      : 0;
  const downPct = price > 0 ? (down / price) * 100 : 0;

  const hasInputs = annualIncome > 0 && price > 0;

  function getLoanEligibility(loan: LoanType) {
    const scoreOk = creditOpt.minScore >= loan.minScore;
    const downOk = downPct >= loan.minDownPct;
    const dtiOk = dti <= loan.maxDTI;
    if (scoreOk && downOk && dtiOk) return "likely";
    if (scoreOk && dtiOk) return "possible"; // only down missing
    return "unlikely";
  }

  const eligibilityConfig: Record<
    string,
    { label: string; dotStyle: CSSProperties; badgeStyle: CSSProperties }
  > = {
    likely: {
      label: "Likely Eligible",
      dotStyle: { backgroundColor: "var(--color-success)" },
      badgeStyle: {
        color: "var(--color-success)",
        backgroundColor:
          "color-mix(in oklch, var(--color-success) 10%, transparent)",
        borderColor:
          "color-mix(in oklch, var(--color-success) 30%, transparent)",
      },
    },
    possible: {
      label: "Possibly Eligible",
      dotStyle: { backgroundColor: "var(--color-warning)" },
      badgeStyle: {
        color: "var(--color-warning)",
        backgroundColor:
          "color-mix(in oklch, var(--color-warning) 10%, transparent)",
        borderColor:
          "color-mix(in oklch, var(--color-warning) 30%, transparent)",
      },
    },
    unlikely: {
      label: "Unlikely",
      dotStyle: { backgroundColor: "var(--color-destructive)" },
      badgeStyle: {
        color: "var(--color-destructive)",
        backgroundColor:
          "color-mix(in oklch, var(--color-destructive) 10%, transparent)",
        borderColor:
          "color-mix(in oklch, var(--color-destructive) 30%, transparent)",
      },
    },
  };

  return (
    <div className="space-y-8 pt-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Mortgage Qualifier
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          See which loan types you may qualify for. Results update as you type.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Form */}
        <div className="bg-card border border-border rounded-xl p-6 card-shadow space-y-6">
          <h2 className="font-semibold text-foreground">Your Profile</h2>

          <div className="space-y-2">
            <Label htmlFor="mq-credit">Credit Score Range</Label>
            <Select value={creditScore} onValueChange={setCreditScore}>
              <SelectTrigger
                id="mq-credit"
                data-ocid="qualify.credit_score.select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CREDIT_SCORE_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="mq-income">Annual Income</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                $
              </span>
              <Input
                id="mq-income"
                type="number"
                min="0"
                placeholder="120000"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                className="pl-7"
                data-ocid="qualify.income.input"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="mq-debts">Monthly Debts</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                $
              </span>
              <Input
                id="mq-debts"
                type="number"
                min="0"
                placeholder="500"
                value={debts}
                onChange={(e) => setDebts(e.target.value)}
                className="pl-7"
                data-ocid="qualify.debts.input"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="mq-down">Down Payment</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                $
              </span>
              <Input
                id="mq-down"
                type="number"
                min="0"
                placeholder="60000"
                value={downPayment}
                onChange={(e) => setDownPayment(e.target.value)}
                className="pl-7"
                data-ocid="qualify.down_payment.input"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="mq-price">Home Price</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                $
              </span>
              <Input
                id="mq-price"
                type="number"
                min="0"
                placeholder="500000"
                value={homePrice}
                onChange={(e) => setHomePrice(e.target.value)}
                className="pl-7"
                data-ocid="qualify.home_price.input"
              />
            </div>
            {price > 0 && down > 0 && (
              <p className="text-xs text-muted-foreground">
                {downPct.toFixed(1)}% down · Loan: {formatMoney(loanAmount)}
              </p>
            )}
          </div>
        </div>

        {/* Results — fixed min-height prevents layout shift */}
        <div style={{ minHeight: "var(--qualify-min-height)" }}>
          {hasInputs ? (
            <div className="space-y-4" data-ocid="qualify.results.panel">
              {/* Monthly Payment */}
              <div className="bg-primary text-primary-foreground rounded-xl p-6 card-shadow">
                <p className="text-sm font-medium opacity-80 mb-1">
                  Estimated Monthly Payment
                </p>
                <p className="text-4xl font-bold tracking-tight">
                  {formatMoney(Math.round(monthlyPayment))}
                </p>
                <p className="text-xs opacity-70 mt-1">
                  {(effectiveRate * 100).toFixed(2)}% rate · 30yr fixed ·{" "}
                  {formatMoney(loanAmount)} loan
                </p>
              </div>

              {/* Loan Types */}
              <div className="bg-card border border-border rounded-xl p-5 card-shadow space-y-3">
                <div className="flex items-center gap-2 mb-1">
                  <BadgeCheck className="w-4 h-4 text-primary" />
                  <p className="text-sm font-semibold text-foreground">
                    Loan Eligibility
                  </p>
                </div>
                {LOAN_TYPES.map((loan) => {
                  const elig = getLoanEligibility(loan);
                  const config = eligibilityConfig[elig];
                  const reqDown = formatMoney(
                    Math.round(price * (loan.minDownPct / 100)),
                  );
                  return (
                    <div
                      key={loan.id}
                      className="flex items-start gap-3 p-3 rounded-lg border border-border bg-muted/20"
                      data-ocid={`qualify.loan.${loan.id}`}
                    >
                      <div
                        className="shrink-0 mt-0.5 w-2 h-2 rounded-full"
                        style={config.dotStyle}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <p className="text-sm font-semibold text-foreground">
                            {loan.name}
                          </p>
                          <span
                            className="text-xs font-medium px-2 py-0.5 rounded-full border"
                            style={config.badgeStyle}
                          >
                            {config.label}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {loan.description}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Min credit: {loan.minScore} · Min down:{" "}
                          {loan.minDownPct}% ({reqDown}) · Max DTI:{" "}
                          {loan.maxDTI}%
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* DTI + summary */}
              <div className="bg-card border border-border rounded-xl p-5 card-shadow">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Home className="w-4 h-4 text-primary" />
                    <p className="text-sm font-semibold text-foreground">
                      Your DTI Ratio
                    </p>
                  </div>
                  <span
                    className="text-lg font-bold tabular-nums"
                    style={{
                      color:
                        dti <= 43
                          ? "var(--color-success)"
                          : "var(--color-destructive)",
                    }}
                  >
                    {dti.toFixed(0)}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${Math.min(100, dti)}%`,
                      backgroundColor:
                        dti <= 28
                          ? "var(--color-success)"
                          : dti <= 43
                            ? "var(--color-warning)"
                            : "var(--color-destructive)",
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Ideal: under 28%. Maximum for most loans: 43–57%.
                </p>
              </div>

              <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/30 border border-border rounded-lg p-3">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <p>
                  Estimates only. Final qualification depends on full lender
                  review, employment, assets, and credit history.
                </p>
              </div>
            </div>
          ) : (
            <div
              className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground h-full flex flex-col items-center justify-center gap-3"
              data-ocid="qualify.empty_state"
            >
              <BadgeCheck className="w-10 h-10 opacity-30" />
              <p className="text-sm">
                Fill in your profile to see loan options.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
