import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { Link, useNavigate } from "@tanstack/react-router";
import { Loader2, Shield } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";

export default function SignUpPage() {
  const { login, isLoggingIn, isAuthenticated, isInitializing } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      toast.success("Account created! Welcome to EstateFlow.");
      navigate({ to: "/dashboard" });
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/20 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <h1 className="font-display text-2xl font-bold text-foreground">
            Create your account
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Join EstateFlow to save listings, schedule showings, and more.
          </p>
        </div>

        <div className="bg-card rounded-xl border border-border p-8 shadow-card">
          <div className="space-y-4">
            <div className="text-center mb-2">
              <p className="text-sm text-muted-foreground">
                Sign up instantly with Internet Identity — no email or password
                required.
              </p>
            </div>

            <Button
              className="w-full h-12 text-base font-semibold"
              onClick={login}
              disabled={isLoggingIn || isInitializing}
              data-ocid="auth.signup.primary_button"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Connecting…
                </>
              ) : (
                <>
                  <div className="w-5 h-5 mr-2 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                    <Shield className="w-3 h-3" />
                  </div>
                  Continue with Internet Identity
                </>
              )}
            </Button>

            {isLoggingIn && (
              <p className="text-xs text-muted-foreground text-center">
                A popup will open to complete sign-up. Please allow popups for
                this site.
              </p>
            )}

            <div className="rounded-lg bg-muted/50 border border-border p-4">
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-primary shrink-0" />
                  No passwords — your device authenticates you
                </li>
                <li className="flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-primary shrink-0" />
                  Private key stays on your device
                </li>
                <li className="flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-primary shrink-0" />
                  Works across all your devices
                </li>
              </ul>
            </div>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{" "}
            <Link
              to="/sign-in"
              className="text-primary font-medium hover:underline"
              data-ocid="auth.signin.link"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
