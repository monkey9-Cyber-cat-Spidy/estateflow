import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle,
  DollarSign,
  Home,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";

type Step = 1 | 2 | 3 | "result";

export default function AffordPage() {
  const [step, setStep] = useState<Step>(1);
  const [income, setIncome] = useState("");
  const [debts, setDebts] = useState("");
  const [downPayment, setDownPayment] = useState("");

  function calcMaxPrice() {
    const annualIncome = Number.parseFloat(income) || 0;
    const monthlyDebts = Number.parseFloat(debts) || 0;
    const down = Number.parseFloat(downPayment) || 0;
    const maxMonthly = (annualIncome / 12) * 0.28 - monthlyDebts;
    if (maxMonthly <= 0) return 0;
    return Math.round(maxMonthly / 0.005 + down);
  }

  const maxPrice = calcMaxPrice();

  const steps = [
    { num: 1, label: "Income" },
    { num: 2, label: "Debts" },
    { num: 3, label: "Down Payment" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30 flex flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 mb-4">
            <Calculator className="w-7 h-7 text-primary" />
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Home Affordability Quiz
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Answer 3 quick questions to find homes in your budget.
          </p>
        </div>

        {step !== "result" && (
          <div className="flex items-center justify-center gap-3 mb-8">
            {steps.map((s, i) => (
              <div key={s.num} className="flex items-center gap-3">
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold transition-colors ${
                    step === s.num
                      ? "bg-primary text-primary-foreground"
                      : (step as number) > s.num
                        ? "bg-primary/20 text-primary"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {(step as number) > s.num ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    s.num
                  )}
                </div>
                <span
                  className={`text-xs font-medium ${step === s.num ? "text-foreground" : "text-muted-foreground"}`}
                >
                  {s.label}
                </span>
                {i < steps.length - 1 && <div className="w-8 h-px bg-border" />}
              </div>
            ))}
          </div>
        )}

        <Card className="shadow-xl border-border/50">
          {step === 1 && (
            <>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-primary" />
                  Annual Household Income
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Combined gross income before taxes from all sources.
                </p>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="income" data-ocid="afford.income.input">
                    Annual Income ($)
                  </Label>
                  <Input
                    id="income"
                    type="number"
                    min="0"
                    placeholder="e.g. 120000"
                    value={income}
                    onChange={(e) => setIncome(e.target.value)}
                    className="text-lg h-12"
                    data-ocid="afford.income.input"
                  />
                  {income && (
                    <p className="text-xs text-muted-foreground">
                      $
                      {(Number.parseFloat(income) / 12).toLocaleString(
                        undefined,
                        { maximumFractionDigits: 0 },
                      )}
                      /month
                    </p>
                  )}
                </div>
                <Button
                  className="w-full gap-2"
                  disabled={!income || Number.parseFloat(income) <= 0}
                  onClick={() => setStep(2)}
                  data-ocid="afford.next.button"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </Button>
              </CardContent>
            </>
          )}

          {step === 2 && (
            <>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Monthly Debt Payments
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Include car loans, student loans, credit cards, etc.
                </p>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="debts">Total Monthly Debts ($)</Label>
                  <Input
                    id="debts"
                    type="number"
                    min="0"
                    placeholder="e.g. 500"
                    value={debts}
                    onChange={(e) => setDebts(e.target.value)}
                    className="text-lg h-12"
                    data-ocid="afford.debts.input"
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter 0 if you have no existing debts.
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1 gap-2"
                    onClick={() => setStep(1)}
                    data-ocid="afford.back.button"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </Button>
                  <Button
                    className="flex-1 gap-2"
                    disabled={debts === ""}
                    onClick={() => setStep(3)}
                    data-ocid="afford.next.button"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </>
          )}

          {step === 3 && (
            <>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Home className="w-5 h-5 text-primary" />
                  Down Payment
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  How much can you put down upfront?
                </p>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="down">Down Payment Amount ($)</Label>
                  <Input
                    id="down"
                    type="number"
                    min="0"
                    placeholder="e.g. 60000"
                    value={downPayment}
                    onChange={(e) => setDownPayment(e.target.value)}
                    className="text-lg h-12"
                    data-ocid="afford.downpayment.input"
                  />
                  {income && downPayment && (
                    <p className="text-xs text-muted-foreground">
                      {Math.round(
                        (Number.parseFloat(downPayment) /
                          Number.parseFloat(income)) *
                          100,
                      )}
                      % of annual income
                    </p>
                  )}
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1 gap-2"
                    onClick={() => setStep(2)}
                    data-ocid="afford.back.button"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </Button>
                  <Button
                    className="flex-1 gap-2"
                    disabled={downPayment === ""}
                    onClick={() => setStep("result")}
                    data-ocid="afford.calculate.button"
                  >
                    Calculate <Calculator className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </>
          )}

          {step === "result" && (
            <CardContent
              className="pt-8 pb-8 text-center space-y-6"
              data-ocid="afford.result.panel"
            >
              <div>
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">
                  Estimated Maximum Home Price
                </p>
                {maxPrice > 0 ? (
                  <p className="font-display text-5xl font-bold text-primary">
                    ${maxPrice.toLocaleString()}
                  </p>
                ) : (
                  <p className="font-display text-3xl font-bold text-destructive">
                    Debt too high
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  Based on 28% debt-to-income ratio at ~6.5% 30-year rate.
                  Estimated only.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 text-left">
                <div className="rounded-xl bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground">Annual Income</p>
                  <p className="text-sm font-semibold text-foreground">
                    ${Number.parseFloat(income).toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground">Monthly Debts</p>
                  <p className="text-sm font-semibold text-foreground">
                    ${Number.parseFloat(debts).toLocaleString()}/mo
                  </p>
                </div>
                <div className="rounded-xl bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground">Down Payment</p>
                  <p className="text-sm font-semibold text-foreground">
                    ${Number.parseFloat(downPayment).toLocaleString()}
                  </p>
                </div>
              </div>

              {maxPrice > 0 && (
                <div className="space-y-3">
                  <Button
                    asChild
                    className="w-full gap-2"
                    data-ocid="afford.browse.primary_button"
                  >
                    <Link
                      to="/listings"
                      search={{ maxPrice: String(maxPrice) } as any}
                    >
                      <Home className="w-4 h-4" /> Browse Homes in Your Range
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="w-full gap-2"
                    data-ocid="afford.qualify.secondary_button"
                  >
                    <Link to="/qualify">
                      <CheckCircle className="w-4 h-4" /> Get Pre-Qualified
                    </Link>
                  </Button>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setIncome("");
                  setDebts("");
                  setDownPayment("");
                }}
                className="text-sm text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
                data-ocid="afford.restart.button"
              >
                Start Over
              </button>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}
