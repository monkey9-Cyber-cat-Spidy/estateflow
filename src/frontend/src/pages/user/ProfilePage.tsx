import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useActor } from "@/hooks/useActor";
import { useAuth } from "@/hooks/useAuth";
import { queryKeys } from "@/lib/queryKeys";
import { cn } from "@/lib/utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { UserProfile } from "../../backend";
import { UserRole } from "../../backend";

export default function ProfilePage() {
  const { actor, isFetching } = useActor();
  const { principal } = useAuth();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery<UserProfile | null>({
    queryKey: queryKeys.profile(),
    queryFn: async () => {
      if (!actor) return null;
      try {
        return await actor.getCallerUserProfile();
      } catch {
        return null;
      }
    },
    enabled: !!actor && !isFetching,
  });

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    bio: "",
  });
  const [errors, setErrors] = useState({ firstName: "", lastName: "" });
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Pre-fill form when profile loads
  useEffect(() => {
    if (profile) {
      const parts = profile.name.split(" ");
      setForm({
        firstName: parts[0] ?? "",
        lastName: parts.slice(1).join(" ") ?? "",
        email: profile.email,
        phone: profile.phone,
        bio: "",
      });
    }
  }, [profile]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      const profileData: UserProfile = {
        name: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        role: profile?.role ?? UserRole.buyer,
        isSuspended: profile?.isSuspended ?? false,
        createdAt: profile?.createdAt ?? BigInt(0),
        avatarUrl: profile?.avatarUrl ?? undefined,
        recentlyViewedListings: profile?.recentlyViewedListings ?? [],
      };
      await actor.saveCallerUserProfile(profileData);
    },
    onSuccess: () => {
      toast.success("Profile updated successfully");
      queryClient.invalidateQueries({ queryKey: queryKeys.profile() });
    },
    onError: () => {
      toast.error("Failed to update profile");
    },
  });

  const setAvatarUrlMutation = useMutation({
    mutationFn: async (url: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.setAvatarUrl(url);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile() });
      setUploadError("");
      toast.success("Profile photo updated");
    },
    onError: () => {
      setUploadError("Upload failed, please try again.");
      toast.error("Failed to upload photo");
    },
  });

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !actor) return;
    setIsUploading(true);
    setUploadError("");
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setAvatarUrlMutation.mutate(dataUrl, {
        onSettled: () => setIsUploading(false),
      });
    };
    reader.onerror = () => {
      setIsUploading(false);
      setUploadError("Upload failed, please try again.");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const newErrors = { firstName: "", lastName: "" };
    if (!form.firstName.trim()) newErrors.firstName = "First name is required";
    if (!form.lastName.trim()) newErrors.lastName = "Last name is required";
    setErrors(newErrors);
    if (newErrors.firstName || newErrors.lastName) return;
    saveMutation.mutate();
  }

  const initials =
    form.firstName && form.lastName
      ? `${form.firstName[0]}${form.lastName[0]}`.toUpperCase()
      : (principal?.toString().slice(0, 2).toUpperCase() ?? "U");

  const displayName =
    form.firstName || form.lastName
      ? `${form.firstName} ${form.lastName}`.trim()
      : "My Profile";

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-xl">
        <Skeleton className="h-8 w-40" />
        <div className="bg-card border border-border rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-5">
            <Skeleton className="w-20 h-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-48" />
            </div>
          </div>
          {["a", "b", "c", "d"].map((k) => (
            <Skeleton key={k} className="h-10 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          My Profile
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Update your personal information
        </p>
      </div>

      <form onSubmit={handleSave}>
        <div className="bg-card border border-border rounded-xl p-6 card-shadow space-y-6">
          {/* Avatar */}
          <div className="flex items-center gap-5">
            <div className="relative">
              <Avatar className="w-20 h-20">
                {profile?.avatarUrl ? (
                  <AvatarImage
                    src={profile.avatarUrl}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <AvatarFallback className="text-xl bg-primary/10 text-primary">
                    {initials}
                  </AvatarFallback>
                )}
              </Avatar>
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                data-ocid="profile.file_input"
              />
              <Button
                type="button"
                size="icon"
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full shadow"
                data-ocid="profile.upload_button"
                aria-label="Change profile photo"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                {isUploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Camera className="w-3.5 h-3.5" />
                )}
              </Button>
            </div>
            <div>
              <p className="font-semibold text-foreground">{displayName}</p>
              <p className="text-sm text-muted-foreground">
                {principal
                  ? `Principal: ${principal.toString().slice(0, 16)}...`
                  : "Not connected"}
              </p>
              {uploadError && (
                <p
                  className="text-destructive text-xs mt-1"
                  data-ocid="profile.upload_error"
                >
                  {uploadError}
                </p>
              )}
            </div>
          </div>

          {/* Name */}
          <div className="border-t border-border pt-4" />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="p-firstName">First Name</Label>
              <Input
                id="p-firstName"
                value={form.firstName}
                onChange={(e) => {
                  setForm((p) => ({ ...p, firstName: e.target.value }));
                  if (errors.firstName)
                    setErrors((p) => ({ ...p, firstName: "" }));
                }}
                className={cn(
                  "mt-1.5",
                  errors.firstName && "border-destructive",
                )}
                data-ocid="profile.input"
              />
              {errors.firstName && (
                <p
                  className="text-destructive text-xs mt-1"
                  data-ocid="profile.error_state"
                >
                  {errors.firstName}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="p-lastName">Last Name</Label>
              <Input
                id="p-lastName"
                value={form.lastName}
                onChange={(e) => {
                  setForm((p) => ({ ...p, lastName: e.target.value }));
                  if (errors.lastName)
                    setErrors((p) => ({ ...p, lastName: "" }));
                }}
                className={cn(
                  "mt-1.5",
                  errors.lastName && "border-destructive",
                )}
                data-ocid="profile.input"
              />
              {errors.lastName && (
                <p
                  className="text-destructive text-xs mt-1"
                  data-ocid="profile.error_state"
                >
                  {errors.lastName}
                </p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="p-email">Email Address</Label>
            <Input
              id="p-email"
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm((p) => ({ ...p, email: e.target.value }))
              }
              className="mt-1.5"
              data-ocid="profile.input"
            />
          </div>

          <div>
            <Label htmlFor="p-phone">Phone Number</Label>
            <Input
              id="p-phone"
              type="tel"
              value={form.phone}
              onChange={(e) =>
                setForm((p) => ({ ...p, phone: e.target.value }))
              }
              className="mt-1.5"
              data-ocid="profile.input"
            />
          </div>

          <div className="border-t border-border pt-4" />
          <div>
            <Label htmlFor="p-bio">Bio</Label>
            <Textarea
              id="p-bio"
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              rows={3}
              className="mt-1.5 resize-none"
              data-ocid="profile.textarea"
            />
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={saveMutation.isPending}
              data-ocid="profile.save_button"
            >
              {saveMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
