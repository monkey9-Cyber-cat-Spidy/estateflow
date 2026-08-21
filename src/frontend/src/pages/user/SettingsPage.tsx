import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { toast } from "sonner";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function SettingsPage() {
  const [notifications, setNotifications] = useState({
    emailNewListings: true,
    emailPriceDrops: true,
    emailInquiryReplies: true,
    smsNewListings: false,
    smsTourReminders: true,
  });

  const [emailValue, setEmailValue] = useState("john.doe@email.com");
  const [emailError, setEmailError] = useState("");

  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [pwErrors, setPwErrors] = useState({ next: "", confirm: "" });

  function handleUpdateEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!emailValue.trim() || !isValidEmail(emailValue)) {
      setEmailError("Enter a valid email address");
      return;
    }
    setEmailError("");
    toast.success("Email updated successfully");
  }

  function handleUpdatePassword(e: React.FormEvent) {
    e.preventDefault();
    const newErrors = { next: "", confirm: "" };
    if (passwords.next.length < 8) {
      newErrors.next = "Password must be at least 8 characters";
    }
    if (passwords.next !== passwords.confirm) {
      newErrors.confirm = "Passwords do not match";
    }
    setPwErrors(newErrors);
    if (newErrors.next || newErrors.confirm) return;
    toast.success("Password changed successfully");
    setPasswords({ current: "", next: "", confirm: "" });
    setPwErrors({ next: "", confirm: "" });
  }

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Settings
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your account preferences
        </p>
      </div>

      <Tabs defaultValue="account">
        <TabsList data-ocid="settings.tab">
          <TabsTrigger value="account" data-ocid="settings.tab">
            Account
          </TabsTrigger>
          <TabsTrigger value="notifications" data-ocid="settings.tab">
            Notifications
          </TabsTrigger>
          <TabsTrigger value="privacy" data-ocid="settings.tab">
            Privacy
          </TabsTrigger>
        </TabsList>

        {/* Account Tab */}
        <TabsContent value="account" className="mt-5">
          <div className="bg-card border border-border rounded-xl p-6 card-shadow space-y-5">
            {/* Email Section */}
            <div>
              <h3 className="text-base font-semibold text-foreground mb-4">
                Email Address
              </h3>
              <form onSubmit={handleUpdateEmail} noValidate>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="s-email">Current Email</Label>
                    <Input
                      id="s-email"
                      type="email"
                      value={emailValue}
                      onChange={(e) => {
                        setEmailValue(e.target.value);
                        if (emailError) setEmailError("");
                      }}
                      className={cn(
                        "mt-1.5",
                        emailError && "border-destructive",
                      )}
                      data-ocid="settings.input"
                    />
                    {emailError && (
                      <p
                        className="text-destructive text-xs mt-1"
                        data-ocid="settings.error_state"
                      >
                        {emailError}
                      </p>
                    )}
                  </div>
                  <Button
                    type="submit"
                    size="sm"
                    data-ocid="settings.save_button"
                  >
                    Update Email
                  </Button>
                </div>
              </form>
            </div>
            <Separator />

            {/* Password Section */}
            <div>
              <h3 className="text-base font-semibold text-foreground mb-4">
                Change Password
              </h3>
              <form onSubmit={handleUpdatePassword} noValidate>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="s-current-pw">Current Password</Label>
                    <Input
                      id="s-current-pw"
                      type="password"
                      value={passwords.current}
                      onChange={(e) =>
                        setPasswords((p) => ({ ...p, current: e.target.value }))
                      }
                      placeholder="••••••••"
                      className="mt-1.5"
                      data-ocid="settings.input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="s-new-pw">New Password</Label>
                    <Input
                      id="s-new-pw"
                      type="password"
                      value={passwords.next}
                      onChange={(e) => {
                        setPasswords((p) => ({ ...p, next: e.target.value }));
                        if (pwErrors.next)
                          setPwErrors((p) => ({ ...p, next: "" }));
                      }}
                      placeholder="Min. 8 characters"
                      className={cn(
                        "mt-1.5",
                        pwErrors.next && "border-destructive",
                      )}
                      data-ocid="settings.input"
                    />
                    {pwErrors.next && (
                      <p
                        className="text-destructive text-xs mt-1"
                        data-ocid="settings.error_state"
                      >
                        {pwErrors.next}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="s-confirm-pw">Confirm New Password</Label>
                    <Input
                      id="s-confirm-pw"
                      type="password"
                      value={passwords.confirm}
                      onChange={(e) => {
                        setPasswords((p) => ({
                          ...p,
                          confirm: e.target.value,
                        }));
                        if (pwErrors.confirm)
                          setPwErrors((p) => ({ ...p, confirm: "" }));
                      }}
                      placeholder="Confirm new password"
                      className={cn(
                        "mt-1.5",
                        pwErrors.confirm && "border-destructive",
                      )}
                      data-ocid="settings.input"
                    />
                    {pwErrors.confirm && (
                      <p
                        className="text-destructive text-xs mt-1"
                        data-ocid="settings.error_state"
                      >
                        {pwErrors.confirm}
                      </p>
                    )}
                  </div>
                  <Button
                    type="submit"
                    size="sm"
                    data-ocid="settings.save_button"
                  >
                    Update Password
                  </Button>
                </div>
              </form>
            </div>
            <Separator />

            {/* Danger Zone */}
            <div>
              <h3 className="text-base font-semibold text-foreground mb-1">
                Danger Zone
              </h3>
              <p className="text-sm text-muted-foreground mb-3">
                Permanently delete your account and all data.
              </p>
              <Button
                variant="destructive"
                size="sm"
                data-ocid="settings.delete_button"
              >
                Delete Account
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="mt-5">
          <div className="bg-card border border-border rounded-xl p-6 card-shadow space-y-5">
            <div>
              <h3 className="text-base font-semibold text-foreground mb-4">
                Email Notifications
              </h3>
              <div className="space-y-4">
                {(
                  [
                    {
                      key: "emailNewListings" as const,
                      label: "New listings matching saved searches",
                      desc: "Get notified when new properties match your criteria",
                    },
                    {
                      key: "emailPriceDrops" as const,
                      label: "Price drops on saved homes",
                      desc: "Be alerted when saved properties reduce in price",
                    },
                    {
                      key: "emailInquiryReplies" as const,
                      label: "Replies to your inquiries",
                      desc: "Receive email when agents respond to your messages",
                    },
                  ] as const
                ).map(({ key, label, desc }) => (
                  <div
                    key={key}
                    className="flex items-start justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {label}
                      </p>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </div>
                    <Switch
                      checked={notifications[key]}
                      onCheckedChange={(checked) => {
                        setNotifications((p) => ({ ...p, [key]: checked }));
                        toast.success("Notification preference saved");
                      }}
                      data-ocid="settings.switch"
                    />
                  </div>
                ))}
              </div>
            </div>
            <Separator />
            <div>
              <h3 className="text-base font-semibold text-foreground mb-4">
                SMS Notifications
              </h3>
              <div className="space-y-4">
                {(
                  [
                    {
                      key: "smsNewListings" as const,
                      label: "New listing alerts via text",
                      desc: "Instant SMS when hot new listings are available",
                    },
                    {
                      key: "smsTourReminders" as const,
                      label: "Tour reminders",
                      desc: "Receive reminder texts before scheduled tours",
                    },
                  ] as const
                ).map(({ key, label, desc }) => (
                  <div
                    key={key}
                    className="flex items-start justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {label}
                      </p>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </div>
                    <Switch
                      checked={notifications[key]}
                      onCheckedChange={(checked) => {
                        setNotifications((p) => ({ ...p, [key]: checked }));
                        toast.success("Notification preference saved");
                      }}
                      data-ocid="settings.switch"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Privacy Tab */}
        <TabsContent value="privacy" className="mt-5">
          <div className="bg-card border border-border rounded-xl p-6 card-shadow space-y-4">
            <h3 className="text-base font-semibold text-foreground mb-4">
              Privacy Settings
            </h3>
            <div className="space-y-4">
              {[
                {
                  label: "Show profile to agents",
                  desc: "Let agents see your profile when you inquire",
                },
                {
                  label: "Allow search history tracking",
                  desc: "Improve recommendations based on your activity",
                },
                {
                  label: "Share data with partners",
                  desc: "Help us improve with anonymized usage data",
                },
              ].map(({ label, desc }) => (
                <div
                  key={label}
                  className="flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {label}
                    </p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                  <Switch
                    defaultChecked
                    onCheckedChange={() =>
                      toast.success("Privacy setting updated")
                    }
                    data-ocid="settings.switch"
                  />
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
