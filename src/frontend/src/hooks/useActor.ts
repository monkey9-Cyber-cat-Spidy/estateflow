// Pre-bound wrapper so callers can write `useActor()` without passing createActor.
// All 29 files that import from @/hooks/useActor use this zero-argument form.
import { createActor } from "@/backend";
import { useActor as _useActor } from "@caffeineai/core-infrastructure";

export function useActor() {
  return _useActor(createActor);
}
