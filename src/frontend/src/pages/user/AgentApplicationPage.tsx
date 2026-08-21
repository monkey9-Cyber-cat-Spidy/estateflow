import { type AgentApplication, AgentApplicationStatus } from "@/backend";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useActor } from "@/hooks/useActor";
import { useAuth } from "@/hooks/useAuth";
import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useState } from "react";

interface FormState {
  name: string;
  email: string;
  licenseNumber: string;
  brokerage: string;
  message: string;
}

const initialForm: FormState = {
  name: "",
  email: "",
  licenseNumber: "",
  brokerage: "",
  message: "",
};

export default function AgentApplicationPage() {
  const { actor } = useActor();
  const { principal } = useAuth();
  const [form, setForm] = useState<FormState>(initialForm);
  const [successVisible, setSuccessVisible] = useState(false);

  function set<K extends keyof FormState>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  const { mutate, isPending, error, reset } = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected. Please sign in.");
      if (!principal) throw new Error("No identity found. Please sign in.");

      const app: AgentApplication = {
        id: BigInt(Date.now()),
        status: AgentApplicationStatus.pending,
        applicant: principal,
        name: form.name.trim(),
        email: form.email.trim(),
        licenseNumber: form.licenseNumber.trim(),
        brokerage: form.brokerage.trim(),
        message: form.message.trim(),
        submittedAt: BigInt(Date.now()),
      };

      const result = await actor.submitAgentApplication(app);
      if (result.__kind__ === "err") {
        const reason =
          result.err === "alreadyApplied"
            ? "You have already submitted an application."
            : "Invalid application data. Please check your inputs.";
        throw new Error(reason);
      }
      return result;
    },
    onSuccess: () => {
      setForm(initialForm);
      setSuccessVisible(true);
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    reset();
    setSuccessVisible(false);
    mutate();
  }

  const isFormEmpty =
    !form.name.trim() ||
    !form.email.trim() ||
    !form.licenseNumber.trim() ||
    !form.brokerage.trim();

  return (
    <div className="max-w-xl mx-auto py-10 px-4">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-foreground">
          Apply to Become an Agent
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Fill in your professional details below. Our team reviews all
          applications within 2 business days.
        </p>
      </div>

      {/* Success state */}
      {successVisible && (
        <div
          className="mb-8 rounded-xl border border-success/20 bg-success/5 p-6 text-center space-y-4"
          data-ocid="agent_apply.success_state"
        >
          <CheckCircle2 className="w-10 h-10 text-success mx-auto" />
          <div className="space-y-1">
            <h3 className="font-semibold text-foreground">
              Application Submitted
            </h3>
            <p className="text-sm text-muted-foreground">
              Your application has been received. Our team reviews all
              applications within 2 business days — we'll notify you by email
              once a decision has been made.
            </p>
          </div>
          <div className="flex flex-col gap-2 pt-1">
            <Button
              asChild
              variant="default"
              className="w-full"
              data-ocid="agent_apply.view_dashboard.button"
            >
              <Link to="/dashboard">Go to my dashboard</Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => setSuccessVisible(false)}
              data-ocid="agent_apply.submit_another.button"
            >
              Submit another application
            </Button>
          </div>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div
          className="mb-6 rounded-lg border border-destructive/20 bg-destructive/5 p-4 flex gap-3 items-start"
          data-ocid="agent_apply.error_state"
        >
          <AlertCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-destructive">
              Submission failed
            </p>
            <p className="text-sm text-muted-foreground mt-0.5">
              {error instanceof Error
                ? error.message
                : "Something went wrong. Please try again."}
            </p>
          </div>
        </div>
      )}

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-card border border-border rounded-xl p-6 sm:p-8 space-y-5 card-shadow"
        data-ocid="agent_apply.form"
      >
        {/* Name */}
        <div className="space-y-1.5">
          <Label htmlFor="agent-apply-name">
            Full Name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="agent-apply-name"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="Jane Smith"
            required
            disabled={isPending}
            data-ocid="agent_apply.name.input"
          />
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <Label htmlFor="agent-apply-email">
            Email Address <span className="text-destructive">*</span>
          </Label>
          <Input
            id="agent-apply-email"
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="jane@realty.com"
            required
            disabled={isPending}
            data-ocid="agent_apply.email.input"
          />
        </div>

        {/* License Number */}
        <div className="space-y-1.5">
          <Label htmlFor="agent-apply-license">
            License Number <span className="text-destructive">*</span>
          </Label>
          <Input
            id="agent-apply-license"
            value={form.licenseNumber}
            onChange={(e) => set("licenseNumber", e.target.value)}
            placeholder="RE-123456"
            required
            disabled={isPending}
            data-ocid="agent_apply.license_number.input"
          />
        </div>

        {/* Brokerage */}
        <div className="space-y-1.5">
          <Label htmlFor="agent-apply-brokerage">
            Brokerage <span className="text-destructive">*</span>
          </Label>
          <Input
            id="agent-apply-brokerage"
            value={form.brokerage}
            onChange={(e) => set("brokerage", e.target.value)}
            placeholder="Keller Williams, Compass, Independent…"
            required
            disabled={isPending}
            data-ocid="agent_apply.brokerage.input"
          />
        </div>

        {/* Message */}
        <div className="space-y-1.5">
          <Label htmlFor="agent-apply-message">
            Why do you want to join EstateFlow?{" "}
            <span className="text-muted-foreground font-normal">
              (optional)
            </span>
          </Label>
          <Textarea
            id="agent-apply-message"
            value={form.message}
            onChange={(e) => set("message", e.target.value)}
            placeholder="Tell us about your experience and what you're looking to achieve…"
            rows={4}
            disabled={isPending}
            data-ocid="agent_apply.message.textarea"
          />
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={isPending || isFormEmpty}
          data-ocid="agent_apply.submit_button"
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Submitting…
            </>
          ) : (
            "Submit Application"
          )}
        </Button>
      </form>
    </div>
  );
}
