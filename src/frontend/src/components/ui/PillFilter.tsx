interface PillFilterProps {
  label: string;
  active: boolean;
  onClick: () => void;
  className?: string;
}

export default function PillFilter({
  label,
  active,
  onClick,
  className = "",
}: PillFilterProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border ${
        active
          ? "bg-primary text-primary-foreground border-primary"
          : "bg-card text-foreground border-border hover:border-primary/40 hover:bg-accent"
      } ${className}`}
      data-ocid="filter.listingtype.toggle"
    >
      {label}
    </button>
  );
}
