import type { AgentApplication } from "@/backend";
import {
  AgentApplicationStatus,
  Variant_validationError_alreadyApplied,
} from "@/backend";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useActor } from "@/hooks/useActor";
import { useAuth } from "@/hooks/useAuth";
import { queryKeys } from "@/lib/queryKeys";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  Briefcase,
  ChevronRight,
  Clock,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function AgentApplyPage() {
  const { actor, isFetching } = useActor();
  const { isAuthenticated, principal } = useAuth();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    name: "",
    email: "",
    licenseNumber: "",
    brokerage: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showReapplyForm, setShowReapplyForm] = useState(false);

  const principalStr = principal?.toText() ?? "";

  const { data: existingApp, isLoading: checkingApp } = useQuery({
    queryKey: queryKeys.agent.application(principalStr),
    queryFn: async () => {
      if (!actor) return null;
      try {
        return await actor.getMyAgentApplication();
      } catch {
        return null;
      }
    },
    enabled: !!actor && !isFetching && isAuthenticated,
  });

  // Invalidate user profile cache when application is approved so role guards update immediately
  useEffect(() => {
    const isApproved =
      existingApp?.status === AgentApplicationStatus.approved ||
      String(existingApp?.status) === "approved";
    if (isApproved && !submitted) {
      queryClient.invalidateQueries({
        queryKey: queryKeys.user.profile(principalStr),
      });
    }
  }, [existingApp?.status, submitted, principalStr, queryClient]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    if (!actor || !principal) {
      toast.error("Please sign in to submit an application");
      return;
    }
    if (!form.name.trim() || !form.email.trim() || !form.licenseNumber.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    setSubmitting(true);
    try {
      const app: AgentApplication = {
        id: 0n,
        applicant: principal,
        name: form.name,
        email: form.email,
        licenseNumber: form.licenseNumber,
        brokerage: form.brokerage,
        message: form.message,
        status: AgentApplicationStatus.pending,
        submittedAt: BigInt(Date.now()) * 1_000_000n,
      };
      const result = await actor.submitAgentApplication(app);
      if (result.__kind__ === "ok") {
        setSubmitted(true);
        setShowReapplyForm(false);
        // Invalidate application cache so real-time status reflects
        queryClient.invalidateQueries({
          queryKey: queryKeys.agent.application(principalStr),
        });
        toast.success(
          "Application submitted! You'll be notified once reviewed.",
        );
      } else {
        // result.__kind__ === "err"
        const errKind = result.err;
        if (errKind === Variant_validationError_alreadyApplied.alreadyApplied) {
          setSubmitError("You already have a pending or approved application");
        } else {
          // validationError
          setSubmitError("Please fill in all required fields");
        }
      }
    } catch {
      toast.error("Failed to submit application. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <Briefcase className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
          <h1 className="font-display text-2xl font-bold text-foreground mb-2">
            Become an EstateFlow Agent
          </h1>
          <p className="text-muted-foreground mb-6">
            Sign in to submit your agent application and join our network of
            verified real estate professionals.
          </p>
          <Button asChild size="lg">
            <Link to="/sign-in">Sign In to Apply</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (checkingApp) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  // Approved state — show confirmation card
  const status = existingApp?.status;
  if (
    (status === AgentApplicationStatus.approved ||
      String(status) === "approved") &&
    !submitted
  ) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div className="bg-card border border-border rounded-md p-6 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-success/10 mb-4">
              <BadgeCheck className="w-7 h-7 text-success" />
            </div>
            <h1 className="font-display text-xl font-bold text-foreground mb-2">
              Application Approved
            </h1>
            <p className="text-muted-foreground mb-6">
              Congratulations! Your agent application has been approved. You now
              have access to your Agent Dashboard.
            </p>
            <Button
              asChild
              size="lg"
              className="w-full gap-2"
              data-ocid="agent_apply.go_to_dashboard.button"
            >
              <Link to="/agent">
                Go to Agent Dashboard
                <ChevronRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Rejected state — show rejection card with optional reason and Reapply button
  if (
    (status === AgentApplicationStatus.rejected ||
      String(status) === "rejected") &&
    !showReapplyForm
  ) {
    const reason = existingApp?.rejectionReason ?? null;
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div
            className="bg-card border border-border rounded-md p-6"
            data-ocid="agent_apply.rejected.card"
          >
            <div className="flex items-start gap-3 mb-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
                <XCircle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <h2 className="font-semibold text-foreground leading-tight">
                  Application Not Approved
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {reason ?? "No specific reason provided"}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                className="flex-1"
                onClick={() => setShowReapplyForm(true)}
                data-ocid="agent_apply.reapply.button"
              >
                Reapply
              </Button>
              <Button variant="outline" asChild className="flex-1">
                <Link to="/">Back to Home</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Pending state — show under-review card
  if (
    (status === AgentApplicationStatus.pending ||
      String(status) === "pending" ||
      submitted) &&
    !showReapplyForm
  ) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div
            className="bg-card border border-border rounded-md p-6 text-center"
            data-ocid="agent_apply.pending.card"
          >
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-warning/10 mb-4">
              <Clock className="w-7 h-7 text-warning" />
            </div>
            <h1 className="font-display text-xl font-bold text-foreground mb-2">
              Application submitted
            </h1>
            <p className="text-muted-foreground mb-6">
              Your application is under review. An admin will be in touch once a
              decision has been made.
            </p>
            <Button variant="outline" asChild>
              <Link to="/">Back to Home</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Application form (new application or reapply after rejection)
  return (
    <div className="min-h-screen bg-background">
      <div className="page-content">
        <div className="page-header">
          <h1>Become an Agent</h1>
          <p>Join our network of top real estate professionals.</p>
        </div>
        <div className="max-w-lg mx-auto">
          <div className="bg-card border border-border rounded-2xl p-8 shadow-md">
            {showReapplyForm && (
              <div className="mb-5 p-3 rounded-md bg-muted/40 border border-border">
                <p className="text-sm text-muted-foreground">
                  Submitting a new application will replace your previous one.
                </p>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="apply-name">
                    Full Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="apply-name"
                    placeholder="Jane Smith"
                    value={form.name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, name: e.target.value }))
                    }
                    data-ocid="agent_apply.name.input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="apply-email">
                    Email Address <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="apply-email"
                    type="email"
                    placeholder="jane@example.com"
                    value={form.email}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, email: e.target.value }))
                    }
                    data-ocid="agent_apply.email.input"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="apply-license">
                    License Number <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="apply-license"
                    placeholder="e.g. RE-123456"
                    value={form.licenseNumber}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, licenseNumber: e.target.value }))
                    }
                    data-ocid="agent_apply.license.input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="apply-brokerage">Brokerage (optional)</Label>
                  <Input
                    id="apply-brokerage"
                    placeholder="e.g. Keller Williams"
                    value={form.brokerage}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, brokerage: e.target.value }))
                    }
                    data-ocid="agent_apply.brokerage.input"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="apply-message">
                  Why do you want to join? (optional)
                </Label>
                <Textarea
                  id="apply-message"
                  placeholder="Tell us about your experience and why you'd like to join EstateFlow..."
                  rows={4}
                  value={form.message}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, message: e.target.value }))
                  }
                  className="resize-none"
                  data-ocid="agent_apply.message.textarea"
                />
              </div>
              {submitError && (
                <p
                  className="text-sm text-destructive"
                  data-ocid="agent_apply.submit.error_state"
                >
                  {submitError}
                </p>
              )}
              <Button
                type="submit"
                size="lg"
                className="w-full gap-2"
                disabled={
                  submitting ||
                  !form.name.trim() ||
                  !form.email.trim() ||
                  !form.licenseNumber.trim()
                }
                data-ocid="agent_apply.submit.button"
              >
                {submitting ? "Submitting..." : "Submit Application"}
                {!submitting && <ChevronRight className="w-4 h-4" />}
              </Button>
            </form>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-6">
            Already an agent?{" "}
            <Link
              to="/agent"
              className="text-primary underline hover:no-underline"
            >
              Go to your dashboard
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
