/**
 * Converts a nanosecond bigint timestamp to a human-readable relative string.
 * e.g. "Just now", "5 min ago", "3h ago", "Yesterday", "3 days ago", "Jan 5, 2024"
 */
export function formatTimeAgo(timestampNs: bigint): string {
  const ms = Number(timestampNs) / 1_000_000;
  const diffMs = Date.now() - ms;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) {
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours === 0) {
      const diffMins = Math.floor(diffMs / (1000 * 60));
      return diffMins <= 1 ? "Just now" : `${diffMins} min ago`;
    }
    return `${diffHours}h ago`;
  }
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Converts a nanosecond bigint timestamp to a short relative string.
 * e.g. "just now", "5m ago", "3h ago", "2d ago", "Jan 5"
 * Used in message thread lists where space is constrained.
 */
export function timeAgo(nanos: bigint): string {
  const ms = Number(nanos / 1_000_000n);
  const now = Date.now();
  const diff = now - ms;
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  if (diff < 7 * 86_400_000) return `${Math.floor(diff / 86_400_000)}d ago`;
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

/**
 * Converts a nanosecond bigint timestamp to a time string.
 * e.g. "3:45 PM"
 * Used for individual message timestamps.
 */
export function formatMessageTime(nanos: bigint): string {
  const ms = Number(nanos / 1_000_000n);
  return new Date(ms).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

/**
 * Formats a tour/schedule date for display.
 * e.g. "Mon, Jan 15, 2025"
 */
export function formatTourDate(dateInput: string | Date): string {
  const dt = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(dt.getTime())) return String(dateInput);
  return dt.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
