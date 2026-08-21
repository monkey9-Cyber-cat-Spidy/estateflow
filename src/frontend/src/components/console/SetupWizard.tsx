/**
 * SetupWizard — the agency's first five minutes (setup-ease canon, VENTRA.md §5c).
 *
 * The setup answer PRE-CONFIGURES the app: each option states what it sets
 * (an answer that drives nothing is a bug), and every value is a default,
 * never a lock. Fork-adapted from the shared FirstRunWizard's stepper shape;
 * the claim phase is omitted because Estates' ownership model is II
 * first-login = admin, not the recovery-code claim.
 *
 * Renders only for an admin on an unconfigured instance (config === null) —
 * agents never see it, and a configured instance never shows it again.
 * One job per screen, one solid button per screen.
 */

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  type AgencyConfig,
  type AgencyServices,
  defaultsForServices,
} from "@/lib/agency";
import { Building2, Check } from "lucide-react";
import { useState } from "react";

const SERVICE_OPTIONS: { value: AgencyServices; label: string }[] = [
  { value: "sales", label: "We sell properties" },
  { value: "lettings", label: "We rent properties out" },
  { value: "both", label: "Both" },
];

const CURRENCIES = ["USD", "GBP", "EUR", "AUD", "CAD"];

export default function SetupWizard({
  onSubmit,
  busy,
  error,
}: {
  onSubmit: (config: AgencyConfig) => void;
  busy?: boolean;
  error?: string | null;
}) {
  const [step, setStep] = useState<0 | 1>(0);
  const [agencyName, setAgencyName] = useState("");
  const [services, setServices] = useState<AgencyServices | null>(null);
  const [currency, setCurrency] = useState("USD");
  const [unit, setUnit] = useState<"sqft" | "sqm">("sqft");

  const finish = () => {
    if (!services) return;
    onSubmit({
      agencyName: agencyName.trim() || null,
      services,
      currency,
      measurementUnit: unit,
      defaultListingType: defaultsForServices(services).defaultListingType,
    });
  };

  return (
    <div className="flex min-h-full items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg rounded-card border border-border bg-card p-8 shadow-medium">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-control bg-primary text-primary-foreground">
            <Building2 size={18} />
          </div>
          <div>
            <div className="font-display text-sm font-semibold">EstateFlow</div>
            <div className="text-xs text-muted-foreground">
              Set up this agency · step {step + 1} of 2
            </div>
          </div>
        </div>

        {step === 0 ? (
          <div className="space-y-6">
            <div>
              <h1 className="font-display text-xl font-semibold">
                What does your agency handle?
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Your answer pre-configures the console. It only sets defaults —
                any listing can still be either type.
              </p>
            </div>

            <div className="space-y-2">
              {SERVICE_OPTIONS.map((opt) => {
                const selected = services === opt.value;
                const bundle = defaultsForServices(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setServices(opt.value)}
                    aria-pressed={selected}
                    className={`w-full rounded-control border p-4 text-left transition-colors ${
                      selected
                        ? "border-primary bg-accent-tint"
                        : "border-border hover:bg-accent"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-sm font-medium ${selected ? "text-accent-deep" : ""}`}
                      >
                        {opt.label}
                      </span>
                      {selected && (
                        <Check size={16} className="text-accent-deep" />
                      )}
                    </div>
                    <ul className="mt-1.5 space-y-0.5">
                      {bundle.sets.map((line) => (
                        <li
                          key={line}
                          className="text-xs text-muted-foreground"
                        >
                          {line}
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="agency-name">Agency name (optional)</Label>
              <Input
                id="agency-name"
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                placeholder="e.g. Harbourline Estates"
              />
            </div>

            <Button
              className="w-full"
              disabled={!services}
              onClick={() => setStep(1)}
            >
              Continue
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <h1 className="font-display text-xl font-semibold">
                Regional defaults
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                How figures read across the console. Changeable later.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label>Currency</Label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Area unit</Label>
              <div className="grid grid-cols-2 gap-2">
                {(["sqft", "sqm"] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnit(u)}
                    aria-pressed={unit === u}
                    className={`rounded-control border px-3 py-2 text-sm ${
                      unit === u
                        ? "border-primary bg-accent-tint font-medium text-accent-deep"
                        : "border-border hover:bg-accent"
                    }`}
                  >
                    {u === "sqft" ? "Square feet" : "Square metres"}
                  </button>
                ))}
              </div>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setStep(0)}
                disabled={busy}
              >
                Back
              </Button>
              <Button className="flex-1" onClick={finish} disabled={busy}>
                {busy ? "Saving…" : "Open the console"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
