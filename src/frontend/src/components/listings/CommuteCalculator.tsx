import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { MockListing } from "@/types/listing";
import {
  Bike,
  Bus,
  Car,
  ChevronDown,
  ChevronUp,
  Clock,
  Info,
  MapPin,
  PersonStanding,
} from "lucide-react";
import { useState } from "react";

interface CommuteCalculatorProps {
  listing: MockListing;
}

type CommuteMode = "drive" | "transit" | "walk" | "bike";

const MODES: {
  id: CommuteMode;
  label: string;
  icon: React.ElementType;
  base: number;
}[] = [
  { id: "drive", label: "Drive", icon: Car, base: 18 },
  { id: "transit", label: "Transit", icon: Bus, base: 32 },
  { id: "walk", label: "Walk", icon: PersonStanding, base: 55 },
  { id: "bike", label: "Bike", icon: Bike, base: 28 },
];

function hashVariance(input: string, city: string, mode: string): number {
  const str = input.toLowerCase().trim() + city + mode;
  let sum = 0;
  for (let i = 0; i < str.length; i++) {
    sum += str.charCodeAt(i);
  }
  return sum % 21; // 0–20
}

function modeLabel(mode: CommuteMode, minutes: number): string {
  const labels: Record<CommuteMode, string> = {
    drive: "by car",
    transit: "by transit",
    walk: "on foot",
    bike: "by bike",
  };
  return `~${minutes} min ${labels[mode]}`;
}

export default function CommuteCalculator({ listing }: CommuteCalculatorProps) {
  const [open, setOpen] = useState(false);
  const [destination, setDestination] = useState("");
  const [mode, setMode] = useState<CommuteMode>("drive");
  const [result, setResult] = useState<string | null>(null);
  const [calculated, setCalculated] = useState(false);

  function handleCalculate() {
    if (destination.trim().length < 3) {
      setResult(null);
      setCalculated(true);
      return;
    }
    const base = MODES.find((m) => m.id === mode)!.base;
    const variance = hashVariance(destination, listing.city, mode);
    const total = base + variance;
    setResult(modeLabel(mode, total));
    setCalculated(true);
  }

  function handleModeChange(newMode: CommuteMode) {
    setMode(newMode);
    setResult(null);
    setCalculated(false);
  }

  return (
    <div
      className="bg-card border border-border rounded-xl overflow-hidden"
      data-ocid="commute.calculator.section"
    >
      {/* Toggle Header */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between p-5 hover:bg-muted/30 transition-colors text-left"
        data-ocid="commute.calculator.toggle"
        aria-expanded={open}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Car className="w-4 h-4 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-display font-bold text-foreground text-base">
                Commute Calculator
              </p>
              <Badge variant="secondary" className="text-xs">
                Estimated times
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Estimate your daily commute from this property
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
        )}
      </button>

      {/* Collapsible body */}
      {open && (
        <div className="px-5 pb-5 space-y-4 border-t border-border">
          {/* Destination Input */}
          <div className="pt-4 space-y-1.5">
            <label
              htmlFor="commute-destination"
              className="text-xs font-medium text-muted-foreground"
            >
              Work address or neighborhood
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="commute-destination"
                value={destination}
                onChange={(e) => {
                  setDestination(e.target.value);
                  setResult(null);
                  setCalculated(false);
                }}
                placeholder="e.g. Downtown Chicago or 123 Main St"
                className="pl-9 h-9 text-sm"
                data-ocid="commute.destination.input"
                onKeyDown={(e) => e.key === "Enter" && handleCalculate()}
              />
            </div>
          </div>

          {/* Mode Selector */}
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">
              Travel mode
            </p>
            <div className="grid grid-cols-4 gap-2">
              {MODES.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleModeChange(id)}
                  className={cn(
                    "flex flex-col items-center gap-1 py-2.5 px-1 rounded-lg border text-xs font-medium transition-all",
                    mode === id
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border bg-muted/30 text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                  data-ocid={`commute.mode.${id}.toggle` as any}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Calculate Button */}
          <Button
            onClick={handleCalculate}
            className="w-full"
            data-ocid="commute.calculate.button"
          >
            <Clock className="w-4 h-4 mr-2" />
            Calculate
          </Button>

          {/* Result */}
          {calculated && (
            <div
              className={cn(
                "rounded-lg p-4 text-center",
                result
                  ? "bg-primary/5 border border-primary/15"
                  : "bg-muted/40 border border-border",
              )}
              data-ocid="commute.result.success_state"
            >
              {result ? (
                <>
                  <div className="flex items-center justify-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    <p className="text-xl font-bold text-primary">{result}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    from {listing.city}
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Enter a destination to estimate commute
                </p>
              )}
            </div>
          )}

          {/* Disclaimer */}
          <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>
              Commute times are estimates and may vary based on traffic, route,
              and conditions.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
