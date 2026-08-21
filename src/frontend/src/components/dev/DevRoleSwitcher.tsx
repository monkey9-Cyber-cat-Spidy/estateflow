import {
  type DevRole,
  IS_DEV_MODE,
  useDevAuth,
} from "@/context/DevAuthContext";

const ROLES: { key: DevRole; label: string }[] = [
  { key: "guest", label: "Guest" },
  { key: "buyer", label: "Buyer" },
  { key: "agent", label: "Agent" },
  { key: "admin", label: "Admin" },
];

export default function DevRoleSwitcher() {
  const { isDevMode, devRole, setDevRole } = useDevAuth();

  // Gate: render null (no DOM node) when not in dev mode
  if (!isDevMode) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[9999] flex items-center justify-between px-4 h-9 bg-primary text-primary-foreground"
      data-ocid="dev.toolbar"
    >
      <div className="flex items-center gap-3">
        <span
          className="text-xs font-bold tracking-wider uppercase"
          title="Gated by IS_DEV_MODE (requires Vite dev build + VITE_DEV_MODE=true). Disabled in production."
        >
          DEV: {devRole ?? "guest"}
        </span>
        <span className="label-sm opacity-70 hidden sm:inline">
          Role switcher active
        </span>
      </div>

      <div className="flex items-center gap-1">
        {ROLES.map(({ key, label }) => {
          const active = devRole === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setDevRole(key)}
              className={`text-xs font-semibold px-2.5 py-0.5 rounded transition-colors duration-150 text-primary-foreground ${
                active ? "bg-white/25" : "bg-white/10 hover:bg-white/20"
              }`}
              data-ocid={`dev.role.${key}`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
