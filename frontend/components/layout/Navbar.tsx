const ACTIONS = [
  "Reset",
  "Compare",
  "AR View",
  "Gemini Helper",
  "Export PDF",
  "Help",
] as const;

export function Navbar() {
  return (
    <header className="border-b border-border bg-bg-secondary px-6 py-3 flex items-center justify-between">
      <div className="flex items-center">
        <span className="text-accent-cyan font-mono font-bold text-lg">SC</span>
        <span className="text-text-secondary text-sm ml-2">
          NED ME-120 — Statics Calculator
        </span>
      </div>
      <nav className="flex items-center gap-2">
        {ACTIONS.map((label) => (
          <button
            key={label}
            type="button"
            className="px-3 py-1.5 rounded-md border border-border text-text-primary text-sm hover:bg-bg-hover transition-colors"
          >
            {label}
          </button>
        ))}
      </nav>
    </header>
  );
}
