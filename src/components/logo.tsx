/** The D is a register book seen from the front: stitched along its spine. */
export function Mark({ className = "", onRed = false }: { className?: string; onRed?: boolean }) {
  return (
    <svg viewBox="0 0 40 44" className={className} aria-hidden="true">
      <path d="M2 2h16c12 0 20 8 20 20s-8 20-20 20H2z" fill={onRed ? "#fff" : "#b8131f"} />
      <path d="M10 7v30" stroke={onRed ? "#b8131f" : "#fff"} strokeWidth="3" strokeDasharray="5 3.33" />
    </svg>
  );
}

export function Logo({ onRed = false }: { onRed?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Mark onRed={onRed} className="h-9 w-auto" />
      <span className={`pt-1 text-[1.6rem] font-bold leading-none tracking-tight ${onRed ? "text-white" : "text-ink"}`}>Diverce IT</span>
    </span>
  );
}
