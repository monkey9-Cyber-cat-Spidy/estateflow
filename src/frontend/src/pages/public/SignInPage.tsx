import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { Link, useNavigate } from "@tanstack/react-router";
import { Loader2, Shield } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";

export default function SignInPage() {
  const { login, isLoggingIn, isAuthenticated, isInitializing } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      toast.success("Signed in successfully");
      navigate({ to: "/dashboard" });
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/20 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <h1 className="font-display text-2xl font-bold text-foreground">
            Welcome back
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Sign in to your EstateFlow account
          </p>
        </div>

        <div className="bg-card rounded-xl border border-border p-8 shadow-card">
          <div className="space-y-4">
            <div className="text-center mb-2">
              <p className="text-sm text-muted-foreground">
                EstateFlow uses Internet Identity — a secure, password-free
                authentication system on the Internet Computer.
              </p>
            </div>

            <Button
              className="w-full h-12 text-base font-semibold"
              onClick={login}
              disabled={isLoggingIn || isInitializing}
              data-ocid="auth.signin.primary_button"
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
                  Sign in with Internet Identity
                </>
              )}
            </Button>

            <div
              className="flex items-center gap-3 py-2"
              data-ocid="auth.signin.loading_state"
              aria-live="polite"
            >
              {isLoggingIn && (
                <p className="text-xs text-muted-foreground text-center w-full">
                  A popup will open to complete sign-in. Please allow popups for
                  this site.
                </p>
              )}
            </div>

            <div className="rounded-lg bg-muted/50 border border-border p-4">
              <div className="flex items-start gap-3">
                <Shield className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <div className="text-xs text-muted-foreground space-y-1">
                  <p className="font-medium text-foreground">
                    What is Internet Identity?
                  </p>
                  <p>
                    A secure, blockchain-based login that doesn&apos;t require
                    passwords. Your private key stays on your device.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Don&apos;t have an account?{" "}
            <Link
              to="/sign-up"
              className="text-primary font-medium hover:underline"
              data-ocid="auth.signup.link"
            >
              Get started free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
