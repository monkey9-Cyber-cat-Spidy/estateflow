import { useActor } from "@/hooks/useActor";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface FavoriteButtonProps {
  listingId: string;
  initialFavorited?: boolean;
  index?: number;
  className?: string;
}

export default function FavoriteButton({
  listingId,
  initialFavorited = false,
  index = 1,
  className = "",
}: FavoriteButtonProps) {
  const [favorited, setFavorited] = useState(initialFavorited);
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated } = useAuth();
  const { actor } = useActor();
  const navigate = useNavigate();

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast("Sign in to save favorites", {
        action: {
          label: "Sign In",
          onClick: () => navigate({ to: "/sign-in" }),
        },
      });
      return;
    }

    const next = !favorited;
    setFavorited(next);
    setIsLoading(true);

    try {
      if (actor) {
        if (next) {
          await actor.addFavorite(BigInt(listingId));
        } else {
          await actor.removeFavorite(BigInt(listingId));
        }
      }
      if (next) {
        toast.success("Saved to favorites");
      } else {
        toast("Removed from favorites");
      }
    } catch {
      // Revert on error
      setFavorited(!next);
      toast.error("Failed to update favorites");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isLoading}
      className={cn(
        "w-8 h-8 rounded-full flex items-center justify-center transition-all duration-150 card-action-btn shadow-sm",
        favorited ? "text-destructive" : "text-white hover:text-destructive/80",
        isLoading && "opacity-60 cursor-wait",
        className,
      )}
      aria-label={favorited ? "Remove from favorites" : "Save to favorites"}
      data-ocid={`listing.favorite_button.${index}`}
    >
      <Heart
        className={cn("w-4 h-4 transition-all", favorited && "fill-current")}
      />
    </button>
  );
}
