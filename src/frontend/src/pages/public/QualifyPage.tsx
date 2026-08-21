import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Calculator,
  ChevronRight,
  TrendingUp,
  Users,
} from "lucide-react";
import { useState } from "react";

type CreditScore = "poor" | "fair" | "good" | "very_good" | "excellent";

const RATE_MAP: Record<CreditScore, number> = {
  poor: 0.075,
  fair: 0.07,
  good: 0.065,
  very_good: 0.06,
  excellent: 0.0575,
};

const CREDIT_OPTIONS: {
  value: CreditScore;
  label: string;
  range: string;
  color: string;
}[] = [
  { value: "poor", label: "Poor", range: "300–579", color: "text-destructive" },
  {
    value: "fair",
    label: "Fair",
    range: "580–669",
    color: "text-warning",
  },
  {
    value: "good",
    label: "Good",
    range: "670–739",
    color: "text-warning",
  },
  {
    value: "very_good",
    label: "Very Good",
    range: "740–799",
    color: "text-primary",
  },
  {
    value: "excellent",
    label: "Excellent",
    range: "800+",
    color: "text-success-foreground",
  },
];

const DOWN_OPTIONS = [10, 15, 20, 25, 30];
const PRICE_PRESETS = [
  { label: "$100K", value: 100000 },
  { label: "$250K", value: 250000 },
  { label: "$500K", value: 500000 },
  { label: "$750K", value: 750000 },
  { label: "$1M+", value: 1000000 },
];

function formatCurrency(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n}`;
}

function calcMonthlyPayment(
  price: number,
  downPct: number,
  rate: number,
  termYears = 30,
): number {
  const principal = price * (1 - downPct / 100);
  const monthlyRate = rate / 12;
  const n = termYears * 12;
  if (monthlyRate === 0) return principal / n;
  return (
    (principal * monthlyRate * (1 + monthlyRate) ** n) /
    ((1 + monthlyRate) ** n - 1)
  );
}

interface StepCardProps {
  children: React.ReactNode;
  className?: string;
}

function StepCard({ children, className }: StepCardProps) {
  return (
    <div
      className={cn(
        "bg-card border border-border rounded-2xl p-8 shadow-md",
        className,
      )}
    >
      {children}
    </div>
  );
}

function OptionPill({
  selected,
  onClick,
  children,
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "px-5 py-2.5 rounded-xl border-2 font-medium text-sm transition-all duration-150",
        selected
          ? "border-primary bg-primary text-primary-foreground shadow-sm"
          : "border-border bg-background text-foreground hover:border-primary/50 hover:bg-primary/5",
        className,
      )}
    >
      {children}
    </button>
  );
}

export default function QualifyPage() {
  const [step, setStep] = useState(1);
  const totalSteps = 5;

  const [purchasePrice, setPurchasePrice] = useState(500000);
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [annualIncome, setAnnualIncome] = useState("");
  const [monthlyDebt, setMonthlyDebt] = useState("");
  const [creditScore, setCreditScore] = useState<CreditScore | null>(null);

  const canAdvance = () => {
    if (step === 1) return purchasePrice > 0;
    if (step === 2) return downPaymentPct > 0;
    if (step === 3) return annualIncome !== "" && Number(annualIncome) > 0;
    if (step === 4) return true;
    if (step === 5) return creditScore !== null;
    return false;
  };

  // Results calculations
  const rate = creditScore ? RATE_MAP[creditScore] : RATE_MAP.good;
  const monthlyPayment = calcMonthlyPayment(
    purchasePrice,
    downPaymentPct,
    rate,
  );
  const grossMonthlyIncome = Number(annualIncome) / 12 || 0;
  const totalMonthlyObligations = monthlyPayment + (Number(monthlyDebt) || 0);
  const dtiRatio =
    grossMonthlyIncome > 0
      ? (totalMonthlyObligations / grossMonthlyIncome) * 100
      : 0;
  // Max purchase price: back-calculate so DTI = 43% (conventional limit)
  const maxMonthlyForHousing =
    grossMonthlyIncome * 0.43 - (Number(monthlyDebt) || 0);
  // Reverse the mortgage formula: P = PMT * [(1+r)^n - 1] / [r * (1+r)^n]
  const n = 360;
  const r = rate / 12;
  const maxLoan =
    maxMonthlyForHousing > 0
      ? (maxMonthlyForHousing * ((1 + r) ** n - 1)) / (r * (1 + r) ** n)
      : 0;
  const maxPurchasePrice = maxLoan / (1 - downPaymentPct / 100);

  const dtiColor =
    dtiRatio <= 28
      ? "text-success-foreground"
      : dtiRatio <= 36
        ? "text-warning"
        : dtiRatio <= 43
          ? "text-warning"
          : "text-destructive";
  const dtiLabel =
    dtiRatio <= 28
      ? "Excellent"
      : dtiRatio <= 36
        ? "Good"
        : dtiRatio <= 43
          ? "Acceptable"
          : "High";

  const steps = [
    "Purchase Price",
    "Down Payment",
    "Income",
    "Monthly Debt",
    "Credit Score",
  ];

  if (step === 6) {
    // Results screen
    return (
      <div className="min-h-screen bg-background">
        <div className="container-page py-12 max-w-2xl">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-success/15 border-2 border-success/30 mb-4">
              <BadgeCheck className="w-8 h-8 text-success-foreground" />
            </div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-2">
              Your Pre-Qualification Estimate
            </h1>
            <p className="text-muted-foreground">
              Based on the information you provided. This is an estimate — a
              lender will provide exact figures.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div
              className="bg-primary text-primary-foreground rounded-2xl p-6 text-center shadow-md"
              data-ocid="qualify.monthly_payment.card"
            >
              <p className="text-sm font-medium opacity-80 mb-1">
                Est. Monthly Payment
              </p>
              <p className="font-display text-3xl font-bold">
                ${Math.round(monthlyPayment).toLocaleString()}
              </p>
              <p className="text-xs opacity-70 mt-1">
                {(rate * 100).toFixed(2)}% rate · 30yr fixed
              </p>
            </div>
            <div
              className="bg-card border border-border rounded-2xl p-6 text-center shadow-sm"
              data-ocid="qualify.dti.card"
            >
              <p className="text-sm font-medium text-muted-foreground mb-1">
                Debt-to-Income Ratio
              </p>
              <p className={cn("font-display text-3xl font-bold", dtiColor)}>
                {grossMonthlyIncome > 0 ? `${dtiRatio.toFixed(0)}%` : "N/A"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {grossMonthlyIncome > 0 ? dtiLabel : "Income required"}
              </p>
            </div>
            <div
              className="bg-card border border-border rounded-2xl p-6 text-center shadow-sm"
              data-ocid="qualify.max_price.card"
            >
              <p className="text-sm font-medium text-muted-foreground mb-1">
                Max Purchase Price
              </p>
              <p className="font-display text-3xl font-bold text-foreground">
                {maxPurchasePrice > 0
                  ? formatCurrency(Math.round(maxPurchasePrice))
                  : "N/A"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                At 43% DTI limit
              </p>
            </div>
          </div>

          <StepCard className="mb-6">
            <h3 className="font-display font-semibold text-foreground mb-4">
              Your Summary
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Purchase Price</span>
                <span className="font-medium text-foreground">
                  {formatCurrency(purchasePrice)}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Down Payment</span>
                <span className="font-medium text-foreground">
                  {downPaymentPct}% (
                  {formatCurrency(
                    Math.round((purchasePrice * downPaymentPct) / 100),
                  )}
                  )
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Loan Amount</span>
                <span className="font-medium text-foreground">
                  {formatCurrency(
                    Math.round(purchasePrice * (1 - downPaymentPct / 100)),
                  )}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Interest Rate</span>
                <span className="font-medium text-foreground">
                  {(rate * 100).toFixed(2)}%
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Annual Income</span>
                <span className="font-medium text-foreground">
                  ${Number(annualIncome).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Monthly Debt</span>
                <span className="font-medium text-foreground">
                  ${Number(monthlyDebt || 0).toLocaleString()}
                </span>
              </div>
            </div>
          </StepCard>

          <div className="bg-warning/10 border border-warning/25 rounded-xl p-4 mb-8">
            <p className="text-xs text-foreground/70 leading-relaxed">
              <strong>Disclaimer:</strong> This pre-qualification estimate is
              for informational purposes only and does not constitute a mortgage
              offer or commitment. Final loan terms depend on credit
              verification, appraisal, employment verification, and lender
              discretion.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/agents"
              className="flex-1"
              data-ocid="qualify.connect_agent.button"
            >
              <Button size="lg" className="w-full gap-2">
                <Users className="w-4 h-4" />
                Connect with an Agent
              </Button>
            </Link>
            <Link
              to="/listings"
              className="flex-1"
              data-ocid="qualify.browse_listings.button"
            >
              <Button size="lg" variant="outline" className="w-full gap-2">
                <TrendingUp className="w-4 h-4" />
                Browse Listings
              </Button>
            </Link>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-6">
            Want to refine?{" "}
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-primary underline hover:no-underline"
              data-ocid="qualify.restart.button"
            >
              Start over
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container-page py-12 max-w-2xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
            <Calculator className="w-6 h-6 text-primary" />
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">
            Get Pre-Qualified
          </h1>
          <p className="text-muted-foreground">
            Answer 5 quick questions to estimate your home-buying power.
          </p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-foreground">
              Step {step} of {totalSteps}
            </p>
            <p className="text-sm text-muted-foreground">{steps[step - 1]}</p>
          </div>
          <Progress
            value={(step / totalSteps) * 100}
            className="h-2"
            data-ocid="qualify.progress"
          />
          <div className="flex mt-2">
            {steps.map((s, i) => (
              <div
                key={s}
                className={cn(
                  "flex-1 text-center text-xs font-medium transition-colors",
                  i + 1 <= step ? "text-primary" : "text-muted-foreground",
                )}
              >
                {i + 1}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        {step === 1 && (
          <StepCard>
            <h2 className="font-display text-xl font-bold text-foreground mb-1">
              What price range are you targeting?
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Select a preset or use the slider to fine-tune.
            </p>

            <div className="flex flex-wrap gap-2 mb-8">
              {PRICE_PRESETS.map((p) => (
                <OptionPill
                  key={p.value}
                  selected={purchasePrice === p.value}
                  onClick={() => setPurchasePrice(p.value)}
                  data-ocid="qualify.price_preset.toggle"
                >
                  {p.label}
                </OptionPill>
              ))}
            </div>

            <div className="space-y-4">
              <Slider
                min={50000}
                max={2000000}
                step={25000}
                value={[purchasePrice]}
                onValueChange={([v]) => setPurchasePrice(v)}
                className="my-4"
                data-ocid="qualify.price.slider"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">$50K</span>
                <div className="text-center">
                  <span className="font-display text-2xl font-bold text-primary">
                    {formatCurrency(purchasePrice)}
                  </span>
                  <p className="text-xs text-muted-foreground">
                    Selected price
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">$2M</span>
              </div>
            </div>
          </StepCard>
        )}

        {step === 2 && (
          <StepCard>
            <h2 className="font-display text-xl font-bold text-foreground mb-1">
              How much can you put down?
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              A larger down payment means a smaller loan and better rates.
            </p>
            <div className="flex flex-wrap gap-3 mb-6">
              {DOWN_OPTIONS.map((pct) => (
                <OptionPill
                  key={pct}
                  selected={downPaymentPct === pct}
                  onClick={() => setDownPaymentPct(pct)}
                  data-ocid="qualify.down_payment.toggle"
                >
                  {pct}%
                </OptionPill>
              ))}
            </div>
            <div className="bg-muted/50 rounded-xl p-4 text-sm">
              <div className="flex justify-between mb-1">
                <span className="text-muted-foreground">Purchase price</span>
                <span className="font-medium text-foreground">
                  {formatCurrency(purchasePrice)}
                </span>
              </div>
              <div className="flex justify-between mb-1">
                <span className="text-muted-foreground">
                  Down payment ({downPaymentPct}%)
                </span>
                <span className="font-medium text-foreground">
                  {formatCurrency(
                    Math.round((purchasePrice * downPaymentPct) / 100),
                  )}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-border">
                <span className="font-medium text-foreground">Loan amount</span>
                <span className="font-bold text-primary">
                  {formatCurrency(
                    Math.round(purchasePrice * (1 - downPaymentPct / 100)),
                  )}
                </span>
              </div>
            </div>
          </StepCard>
        )}

        {step === 3 && (
          <StepCard>
            <h2 className="font-display text-xl font-bold text-foreground mb-1">
              What is your annual income?
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Include all income sources before taxes (gross income).
            </p>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                $
              </span>
              <Input
                type="number"
                placeholder="e.g. 120000"
                value={annualIncome}
                onChange={(e) => setAnnualIncome(e.target.value)}
                className="pl-7 h-12 text-lg"
                data-ocid="qualify.income.input"
              />
            </div>
            {annualIncome && Number(annualIncome) > 0 && (
              <p className="text-sm text-muted-foreground mt-3">
                Monthly gross:{" "}
                <span className="font-semibold text-foreground">
                  ${Math.round(Number(annualIncome) / 12).toLocaleString()}
                </span>
              </p>
            )}
          </StepCard>
        )}

        {step === 4 && (
          <StepCard>
            <h2 className="font-display text-xl font-bold text-foreground mb-1">
              Monthly debt payments?
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Include car loans, student loans, credit card minimums, and other
              recurring debt.
            </p>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                $
              </span>
              <Input
                type="number"
                placeholder="e.g. 500 (0 if none)"
                value={monthlyDebt}
                onChange={(e) => setMonthlyDebt(e.target.value)}
                className="pl-7 h-12 text-lg"
                data-ocid="qualify.debt.input"
              />
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Lenders typically require total monthly debt obligations to be
              below 43% of gross monthly income (DTI ratio).
            </p>
          </StepCard>
        )}

        {step === 5 && (
          <StepCard>
            <h2 className="font-display text-xl font-bold text-foreground mb-1">
              What is your credit score range?
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Higher scores unlock lower interest rates.
            </p>
            <div className="space-y-3">
              {CREDIT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setCreditScore(opt.value)}
                  className={cn(
                    "w-full flex items-center justify-between px-5 py-4 rounded-xl border-2 transition-all duration-150 text-left",
                    creditScore === opt.value
                      ? "border-primary bg-primary/5"
                      : "border-border bg-background hover:border-primary/40 hover:bg-accent/50",
                  )}
                  data-ocid="qualify.credit_score.toggle"
                >
                  <div>
                    <span className={cn("font-semibold text-sm", opt.color)}>
                      {opt.label}
                    </span>
                    <span className="text-xs text-muted-foreground ml-2">
                      {opt.range}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-muted-foreground">
                      ~{(RATE_MAP[opt.value] * 100).toFixed(2)}% rate
                    </span>
                    <ChevronRight
                      className={cn(
                        "w-4 h-4 transition-colors",
                        creditScore === opt.value
                          ? "text-primary"
                          : "text-muted-foreground",
                      )}
                    />
                  </div>
                </button>
              ))}
            </div>
          </StepCard>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6">
          <Button
            variant="ghost"
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
            className="gap-2"
            data-ocid="qualify.back.button"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>

          <Button
            onClick={() => setStep((s) => s + 1)}
            disabled={!canAdvance()}
            className="gap-2"
            data-ocid="qualify.next.button"
          >
            {step === totalSteps ? "See Results" : "Continue"}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
