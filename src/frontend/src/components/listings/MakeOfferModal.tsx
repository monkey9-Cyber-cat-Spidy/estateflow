import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useActor } from "@/hooks/useActor";
import { useAuth } from "@/hooks/useAuth";
import { addNotification } from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import {
  CheckCircle,
  DollarSign,
  Loader2,
  Lock,
  TrendingUp,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const CONTINGENCIES = [
  { id: "inspection", label: "Inspection Contingency" },
  { id: "financing", label: "Financing Contingency" },
  { id: "appraisal", label: "Appraisal Contingency" },
  { id: "home_sale", label: "Home Sale Contingency" },
];

const FINANCING_TYPES = [
  { value: "cash", label: "Cash" },
  { value: "conventional", label: "Conventional" },
  { value: "fha", label: "FHA" },
  { value: "va", label: "VA" },
  { value: "other", label: "Other" },
];

/** Inline offer panel — renders in-page, no overlay. */
interface MakeOfferPanelProps {
  onClose: () => void;
  listingId: string;
  listingTitle: string;
  listingPrice: number;
}

/** @deprecated Use MakeOfferPanel. Left as alias for compatibility. */
export interface MakeOfferModalProps extends MakeOfferPanelProps {
  open?: boolean;
}

export default function MakeOfferModal({
  onClose,
  listingId,
  listingTitle,
  listingPrice,
}: MakeOfferModalProps) {
  const { actor } = useActor();
  const { isAuthenticated, principal } = useAuth();

  const [offerPrice, setOfferPrice] = useState(
    listingPrice > 0 ? listingPrice.toString() : "",
  );
  const [financingType, setFinancingType] = useState("");
  const [contingencies, setContingencies] = useState<string[]>([]);
  const [closingDate, setClosingDate] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [offerSubmitted, setOfferSubmitted] = useState(false);
  const [submittedAmount, setSubmittedAmount] = useState("");

  function toggleContingency(id: string) {
    setContingencies((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  }

  function validate() {
    const errs: Record<string, string> = {};
    const price = Number(offerPrice.replace(/,/g, ""));
    if (!offerPrice || Number.isNaN(price) || price <= 0)
      errs.offerPrice = "Enter a valid offer price";
    if (!financingType) errs.financingType = "Select a financing type";
    if (!closingDate) errs.closingDate = "Select a closing date";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    if (!actor || !principal) return;

    setSubmitting(true);
    try {
      const price = BigInt(Math.round(Number(offerPrice.replace(/,/g, ""))));
      await actor.submitOffer({
        id: BigInt(0),
        status: { __kind__: "pending" } as never,
        buyerId: principal,
        propertyId: BigInt(listingId),
        offerPrice: price,
        financingType,
        contingencies,
        closingDate,
        message,
        timestamp: BigInt(Date.now()),
      });
      const formattedPrice = `$${Number(offerPrice.replace(/,/g, "")).toLocaleString()}`;
      toast.success(
        `Offer submitted for ${formattedPrice} — the agent has been notified.`,
      );
      addNotification({
        type: "offer",
        title: "Offer submitted",
        message: `Your offer of ${formattedPrice} was sent to the agent.`,
      });
      setSubmittedAmount(formattedPrice);
      setOfferSubmitted(true);
    } catch (err) {
      console.error(err);
      toast.error("Failed to submit offer", {
        description: "Please try again or contact the agent directly.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const todayStr = new Date().toISOString().split("T")[0];
  const priceNum = Number(offerPrice.replace(/,/g, ""));
  const listPriceNum = listingPrice;
  const diff = priceNum - listPriceNum;
  const diffPct = listPriceNum > 0 ? (diff / listPriceNum) * 100 : 0;

  if (offerSubmitted) {
    return (
      <div
        className="rounded-xl border border-success/20 bg-success/5 p-6 text-center space-y-4"
        data-ocid="offer.success_state"
      >
        <CheckCircle className="w-10 h-10 text-success mx-auto" />
        <div className="space-y-1">
          <h3 className="font-semibold text-foreground">Offer Submitted</h3>
          <p className="text-sm text-muted-foreground">
            Your offer of {submittedAmount} has been sent to the listing agent.
            You'll be notified when they respond. Track its status in your
            dashboard.
          </p>
        </div>
        <div className="flex flex-col gap-2 pt-1">
          <Button
            asChild
            variant="default"
            className="w-full"
            data-ocid="offer.view_offers.button"
          >
            <Link to="/dashboard">View my offers</Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => {
              setOfferSubmitted(false);
              setSubmittedAmount("");
              setOfferPrice(listingPrice > 0 ? listingPrice.toString() : "");
              setFinancingType("");
              setContingencies([]);
              setClosingDate("");
              setMessage("");
            }}
            data-ocid="offer.make_another.button"
          >
            Make another offer
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl border border-border bg-card p-6 space-y-4"
      data-ocid="offer.panel"
    >
      {/* Heading Row */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-lg text-foreground">
            Make an Offer
          </h3>
          <p className="text-sm text-muted-foreground mt-0.5">{listingTitle}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Close offer form"
          data-ocid="offer.close_button"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {!isAuthenticated ? (
        <div
          className="flex flex-col items-center gap-4 py-8"
          data-ocid="offer.auth.error_state"
        >
          <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
            <Lock className="w-6 h-6 text-muted-foreground" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-foreground">
              Sign in to make an offer
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              You need to be signed in to submit an offer on this property.
            </p>
          </div>
          <Button
            type="button"
            variant="default"
            onClick={onClose}
            data-ocid="offer.auth.close_button"
          >
            Close
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Offer Price */}
          <div>
            <Label htmlFor="offer-price" className="text-sm font-medium">
              Offer Price
            </Label>
            <div className="relative mt-1.5">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="offer-price"
                type="number"
                min="1"
                value={offerPrice}
                onChange={(e) => {
                  setOfferPrice(e.target.value);
                  if (errors.offerPrice)
                    setErrors((p) => ({ ...p, offerPrice: "" }));
                }}
                placeholder={
                  listPriceNum > 0 ? listPriceNum.toString() : "Enter price"
                }
                className={cn(
                  "pl-9",
                  errors.offerPrice && "border-destructive",
                )}
                data-ocid="offer.price.input"
              />
            </div>
            {errors.offerPrice && (
              <p
                className="text-xs text-destructive mt-1"
                data-ocid="offer.price.error_state"
              >
                {errors.offerPrice}
              </p>
            )}
            {priceNum > 0 && listPriceNum > 0 && (
              <p
                className={cn(
                  "text-xs mt-1 flex items-center gap-1",
                  diff > 0
                    ? "text-success"
                    : diff < 0
                      ? "text-destructive"
                      : "text-muted-foreground",
                )}
              >
                <TrendingUp className="w-3 h-3" />
                {diff === 0
                  ? "At list price"
                  : `${Math.abs(diffPct).toFixed(1)}% ${diff > 0 ? "above" : "below"} list price`}
              </p>
            )}
          </div>

          {/* Financing Type */}
          <div>
            <Label className="text-sm font-medium">Financing Type</Label>
            <Select
              value={financingType}
              onValueChange={(v) => {
                setFinancingType(v);
                if (errors.financingType)
                  setErrors((p) => ({ ...p, financingType: "" }));
              }}
            >
              <SelectTrigger
                className={cn(
                  "mt-1.5",
                  errors.financingType && "border-destructive",
                )}
                data-ocid="offer.financing.select"
              >
                <SelectValue placeholder="Select financing type" />
              </SelectTrigger>
              <SelectContent>
                {FINANCING_TYPES.map((ft) => (
                  <SelectItem key={ft.value} value={ft.value}>
                    {ft.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.financingType && (
              <p
                className="text-xs text-destructive mt-1"
                data-ocid="offer.financing.error_state"
              >
                {errors.financingType}
              </p>
            )}
          </div>

          {/* Contingencies */}
          <div>
            <Label className="text-sm font-medium">Contingencies</Label>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {CONTINGENCIES.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <Checkbox
                    id={`contingency-${c.id}`}
                    checked={contingencies.includes(c.id)}
                    onCheckedChange={() => toggleContingency(c.id)}
                    data-ocid="offer.contingency.checkbox"
                  />
                  <label
                    htmlFor={`contingency-${c.id}`}
                    className="cursor-pointer hover:text-foreground transition-colors"
                  >
                    {c.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Closing Date */}
          <div>
            <Label htmlFor="closing-date" className="text-sm font-medium">
              Proposed Closing Date
            </Label>
            <Input
              id="closing-date"
              type="date"
              min={todayStr}
              value={closingDate}
              onChange={(e) => {
                setClosingDate(e.target.value);
                if (errors.closingDate)
                  setErrors((p) => ({ ...p, closingDate: "" }));
              }}
              className={cn(
                "mt-1.5",
                errors.closingDate && "border-destructive",
              )}
              data-ocid="offer.closing_date.input"
            />
            {errors.closingDate && (
              <p
                className="text-xs text-destructive mt-1"
                data-ocid="offer.closing_date.error_state"
              >
                {errors.closingDate}
              </p>
            )}
          </div>

          {/* Message */}
          <div>
            <Label htmlFor="offer-message" className="text-sm font-medium">
              Personal Message{" "}
              <span className="text-muted-foreground font-normal">
                (optional)
              </span>
            </Label>
            <Textarea
              id="offer-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Introduce yourself or share why you love this home..."
              className="mt-1.5 resize-none"
              rows={3}
              data-ocid="offer.message.textarea"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={onClose}
              disabled={submitting}
              data-ocid="offer.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={submitting}
              data-ocid="offer.submit_button"
            >
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {submitting ? "Submitting..." : "Submit Offer"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
