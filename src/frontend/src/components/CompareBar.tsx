import { Button } from "@/components/ui/button";
import { useCompare, useCompareListings } from "@/context/CompareContext";
import { formatPrice } from "@/types/listing";
import { Link } from "@tanstack/react-router";
import { BarChart2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export default function CompareBar() {
  const { compareIds, removeFromCompare, clearCompare } = useCompare();
  const listings = useCompareListings();

  return (
    <AnimatePresence>
      {compareIds.length > 0 && (
        <motion.div
          key="compare-bar"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-0 left-0 right-0 z-50"
          data-ocid="compare.panel"
        >
          {/* Gradient fade above bar */}
          <div className="h-8 bg-gradient-to-t from-background/60 to-transparent pointer-events-none" />
          <div className="bg-card border-t-2 border-primary shadow-[0_-4px_24px_rgba(0,0,0,0.12)]">
            <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-4">
              {/* Icon + label + count badge */}
              <div className="flex items-center gap-2 shrink-0">
                <BarChart2 className="w-4 h-4 text-primary" />
                <span className="text-sm font-semibold text-foreground hidden sm:block">
                  Comparing
                </span>
                <span className="inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold px-2 h-5 min-w-[2rem]">
                  {compareIds.length} / 3
                </span>
              </div>

              {/* Slots */}
              <div className="flex-1 flex items-center gap-3 min-w-0">
                {[0, 1, 2].map((slotIndex) => {
                  const listing = listings[slotIndex];
                  if (listing) {
                    return (
                      <motion.div
                        key={listing.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                        className="flex items-center gap-2 bg-background border border-border rounded-lg px-2.5 py-1.5 min-w-0 max-w-[220px]"
                        data-ocid={`compare.slot.item.${slotIndex + 1}`}
                      >
                        <img
                          src={listing.imageUrl}
                          alt={listing.title}
                          className="w-9 h-9 rounded object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground truncate leading-tight">
                            {formatPrice(listing.price, listing.listingType)}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {listing.city}, {listing.state}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCompare(listing.id)}
                          className="shrink-0 w-5 h-5 rounded-full bg-muted hover:bg-destructive/10 hover:text-destructive flex items-center justify-center text-muted-foreground transition-colors"
                          data-ocid={`compare.slot.delete_button.${slotIndex + 1}`}
                          aria-label={`Remove ${listing.title} from comparison`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </motion.div>
                    );
                  }
                  return (
                    <div
                      key={`empty-${slotIndex}`}
                      className="flex items-center gap-2 border border-dashed border-border rounded-lg px-2.5 py-1.5 w-[160px] h-[52px]"
                    >
                      <p className="text-xs text-muted-foreground/50">
                        + Add property
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={clearCompare}
                  className="text-xs text-muted-foreground hover:text-destructive transition-colors px-2 py-1 rounded hover:bg-destructive/8"
                  data-ocid="compare.clear_button"
                  aria-label="Clear all comparison properties"
                >
                  Clear
                </button>
                <Link to="/compare">
                  <Button
                    size="sm"
                    className="h-8 px-4 font-semibold text-sm shadow-md"
                    data-ocid="compare.primary_button"
                  >
                    <BarChart2 className="w-3.5 h-3.5 mr-1.5" />
                    Compare Now
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
