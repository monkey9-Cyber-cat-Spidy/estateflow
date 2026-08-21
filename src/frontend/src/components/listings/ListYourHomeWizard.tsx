import { SellerLeadStatus } from "@/backend";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useActor } from "@/hooks/useActor";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Home,
  Loader2,
  MapPin,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

type PropertyType = "House" | "Condo" | "Townhouse" | "Land";
const PROPERTY_TYPES: PropertyType[] = ["House", "Condo", "Townhouse", "Land"];
const STEPS = ["Address", "Details", "Photos", "Contact", "Review"] as const;

interface FormData {
  address: string;
  city: string;
  state: string;
  zip: string;
  propertyType: PropertyType;
  beds: string;
  baths: string;
  sqft: string;
  name: string;
  email: string;
  phone: string;
}

const EMPTY: FormData = {
  address: "",
  city: "",
  state: "",
  zip: "",
  propertyType: "House",
  beds: "",
  baths: "",
  sqft: "",
  name: "",
  email: "",
  phone: "",
};

// Client-side value estimate — a transparent $/sqft heuristic (not a fake CMA):
// baseline price-per-sqft, softened for attached/condo/land, nudged by bedroom
// count, returned as a ±8% range rounded to the nearest $1k.
function estimateValue(f: FormData): { low: number; high: number } | null {
  const sqft = Number(f.sqft);
  if (!sqft || sqft < 100) return null;
  const base = 425;
  const typeMult =
    f.propertyType === "Condo"
      ? 0.92
      : f.propertyType === "Townhouse"
        ? 0.96
        : f.propertyType === "Land"
          ? 0.6
          : 1;
  const bedAdj = 1 + Math.max(0, Number(f.beds || 0) - 3) * 0.03;
  const mid = sqft * base * typeMult * bedAdj;
  const round = (n: number) => Math.round(n / 1000) * 1000;
  return { low: round(mid * 0.92), high: round(mid * 1.08) };
}

const money = (n: number) => `$${n.toLocaleString()}`;

function StepRail({ current }: { current: number }) {
  return (
    <div className="flex items-center">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={label} className="flex flex-1 items-center last:flex-none">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : done
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "bg-secondary text-muted-foreground"
                }`}
              >
                {done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
              </span>
              <span
                className={`hidden text-xs font-medium sm:inline ${active ? "text-foreground" : "text-muted-foreground"}`}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className="mx-3 h-px flex-1 bg-border" />
            )}
          </div>
        );
      })}
    </div>
  );
}

function EstimateCallout({ f }: { f: FormData }) {
  const est = estimateValue(f);
  if (!est) return null;
  return (
    <div className="flex items-center gap-3 rounded-xl bg-sidebar-accent px-4 py-3">
      <Sparkles className="h-5 w-5 shrink-0 text-primary" />
      <div className="min-w-0">
        <p className="text-xs text-sidebar-accent-foreground">
          Estimated value
        </p>
        <p className="font-display text-lg font-bold text-gold">
          {money(est.low)} – {money(est.high)}
        </p>
      </div>
      <span className="ml-auto whitespace-nowrap text-xs text-sidebar-accent-foreground">
        from your home’s size &amp; type
      </span>
    </div>
  );
}

export default function ListYourHomeWizard() {
  const { actor } = useActor();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const set = (patch: Partial<FormData>) =>
    setData((d) => ({ ...d, ...patch }));

  const canContinue = useMemo(() => {
    if (step === 0) return data.address.trim().length > 3;
    if (step === 1) return Number(data.sqft) >= 100;
    if (step === 3)
      return (
        data.name.trim().length > 1 &&
        (data.email.trim().length > 3 || data.phone.trim().length > 5)
      );
    return true;
  }, [step, data]);

  async function handleSubmit() {
    if (!actor || submitting) return;
    setSubmitting(true);
    try {
      const est = estimateValue(data);
      await actor.submitSellerLead({
        id: 0n,
        status: SellerLeadStatus.new_,
        contactName: data.name.trim(),
        contactEmail: data.email.trim(),
        contactPhone: data.phone.trim(),
        address: data.address.trim(),
        city: data.city.trim(),
        state: data.state.trim(),
        zip: data.zip.trim(),
        propertyType: data.propertyType,
        bedrooms: BigInt(Number(data.beds) || 0),
        bathrooms: BigInt(Number(data.baths) || 0),
        squareFeet: BigInt(Number(data.sqft) || 0),
        estimatedLow: BigInt(est?.low ?? 0),
        estimatedHigh: BigInt(est?.high ?? 0),
        notes: "",
        createdAt: 0n,
      });
      toast.success("Your listing request was sent to our team.");
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      toast.error("We couldn’t send your request", {
        description: "Please try again in a moment.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-lg">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sidebar-accent">
          <CheckCircle2 className="h-7 w-7 text-primary" />
        </div>
        <h3 className="font-display text-xl font-bold text-foreground">
          Your listing request is in
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          A Prime Realty agent will reach out to {data.name.trim() || "you"} to
          confirm the details, arrange photos, and publish your listing. We
          never list your home until you approve it.
        </p>
        <Button
          variant="outline"
          className="mt-5"
          onClick={() => {
            setData(EMPTY);
            setStep(0);
            setSubmitted(false);
          }}
        >
          List another home
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-lg sm:p-7">
      <div className="mb-1 flex items-center gap-2">
        <Home className="h-5 w-5 text-primary" />
        <h3 className="font-display text-lg font-bold text-foreground">
          List your home with Prime Realty
        </h3>
      </div>
      <p className="mb-5 text-sm text-muted-foreground">
        Tell us about the property. Takes about 3 minutes.
      </p>

      <div className="mb-6">
        <StepRail current={step} />
      </div>

      {step === 0 && (
        <div className="space-y-4">
          <div>
            <Label htmlFor="lyh-address">Property address</Label>
            <div className="relative mt-1.5">
              <MapPin className="-translate-y-1/2 absolute top-1/2 left-3 h-4 w-4 text-primary" />
              <Input
                id="lyh-address"
                className="pl-9"
                placeholder="128 Maple Ave"
                value={data.address}
                onChange={(e) => set({ address: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label htmlFor="lyh-city">City</Label>
              <Input
                id="lyh-city"
                className="mt-1.5"
                placeholder="Austin"
                value={data.city}
                onChange={(e) => set({ city: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="lyh-state">State</Label>
              <Input
                id="lyh-state"
                className="mt-1.5"
                placeholder="TX"
                value={data.state}
                onChange={(e) => set({ state: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="lyh-zip">ZIP</Label>
              <Input
                id="lyh-zip"
                className="mt-1.5"
                placeholder="78704"
                value={data.zip}
                onChange={(e) => set({ zip: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div>
            <Label>Property type</Label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {PROPERTY_TYPES.map((t) => {
                const on = data.propertyType === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => set({ propertyType: t })}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                      on
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "border border-border text-muted-foreground hover:bg-secondary"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label htmlFor="lyh-beds">Beds</Label>
              <Input
                id="lyh-beds"
                type="number"
                min={0}
                className="mt-1.5"
                placeholder="4"
                value={data.beds}
                onChange={(e) => set({ beds: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="lyh-baths">Baths</Label>
              <Input
                id="lyh-baths"
                type="number"
                min={0}
                className="mt-1.5"
                placeholder="3"
                value={data.baths}
                onChange={(e) => set({ baths: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="lyh-sqft">Sqft</Label>
              <Input
                id="lyh-sqft"
                type="number"
                min={0}
                className="mt-1.5"
                placeholder="2,850"
                value={data.sqft}
                onChange={(e) => set({ sqft: e.target.value })}
              />
            </div>
          </div>
          <EstimateCallout f={data} />
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <Label>Photos</Label>
          <div className="flex flex-col items-center justify-center rounded-xl border border-border border-dashed bg-secondary/50 px-4 py-10 text-center">
            <Sparkles className="mb-2 h-6 w-6 text-primary" />
            <span className="text-sm font-medium text-foreground">
              Your agent will capture professional photos
            </span>
            <span className="mt-0.5 text-xs text-muted-foreground">
              No need to upload anything now — we’ll arrange a photographer once
              your agent connects with you.
            </span>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            How should your agent reach you? Add a name and at least one way to
            get in touch.
          </p>
          <div>
            <Label htmlFor="lyh-name">Your name</Label>
            <Input
              id="lyh-name"
              className="mt-1.5"
              placeholder="Jordan Rivera"
              value={data.name}
              onChange={(e) => set({ name: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="lyh-email">Email</Label>
              <Input
                id="lyh-email"
                type="email"
                className="mt-1.5"
                placeholder="you@email.com"
                value={data.email}
                onChange={(e) => set({ email: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="lyh-phone">Phone</Label>
              <Input
                id="lyh-phone"
                type="tel"
                className="mt-1.5"
                placeholder="(512) 555-0148"
                value={data.phone}
                onChange={(e) => set({ phone: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-3">
          <div className="rounded-xl border border-border">
            {[
              [
                "Address",
                [data.address, data.city, data.state, data.zip]
                  .filter(Boolean)
                  .join(", ") || "—",
              ],
              ["Type", data.propertyType],
              [
                "Layout",
                `${data.beds || "—"} bd · ${data.baths || "—"} ba · ${
                  data.sqft ? `${Number(data.sqft).toLocaleString()} sqft` : "—"
                }`,
              ],
              ["Contact", data.name || "—"],
              [
                "Reach you at",
                [data.email, data.phone].filter(Boolean).join(" · ") || "—",
              ],
            ].map(([k, v]) => (
              <div
                key={k}
                className="flex items-center justify-between border-border border-b px-4 py-2.5 text-sm last:border-b-0"
              >
                <span className="text-muted-foreground">{k}</span>
                <span className="font-medium text-foreground">{v}</span>
              </div>
            ))}
          </div>
          <EstimateCallout f={data} />
        </div>
      )}

      <div className="mt-6 flex items-center justify-between">
        {step > 0 ? (
          <Button
            variant="ghost"
            onClick={() => setStep((s) => s - 1)}
            className="text-muted-foreground"
            disabled={submitting}
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
        ) : (
          <span />
        )}
        {step < STEPS.length - 1 ? (
          <Button disabled={!canContinue} onClick={() => setStep((s) => s + 1)}>
            Continue <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Sending…
              </>
            ) : (
              <>
                Submit listing request <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
