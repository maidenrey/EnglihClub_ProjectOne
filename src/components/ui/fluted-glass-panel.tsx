import type { ReactNode } from "react";

interface FlutedGlassPanelProps {
  children?: ReactNode;
  className?: string;
  orbPosition?: "center" | "top-right" | "bottom-left";
}

export function FlutedGlassPanel({
  children,
  className = "",
  orbPosition = "center",
}: FlutedGlassPanelProps) {
  const orbCoords =
    orbPosition === "top-right"
      ? "-top-20 -right-16"
      : orbPosition === "bottom-left"
        ? "-bottom-24 -left-16"
        : "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2";

  return (
    <div className={`relative overflow-hidden bg-white ${className}`}>
      {/* Modern Abstract Deep Navy & Royal Blue Blurred Shapes */}
      <div className={`ec-navy-orb ${orbCoords}`} aria-hidden="true" />
      <div
        className="ec-abstract-blob -top-12 left-10 h-72 w-72 opacity-55"
        style={{
          background:
            "radial-gradient(circle, #1E3A8A 0%, rgba(30, 58, 138, 0) 70%)",
        }}
        aria-hidden="true"
      />
      <div
        className="ec-abstract-blob bottom-8 right-8 h-80 w-80 opacity-45"
        style={{
          background:
            "radial-gradient(circle, #2563EB 0%, rgba(37, 99, 235, 0) 72%)",
        }}
        aria-hidden="true"
      />
      <div
        className="ec-abstract-blob top-1/3 right-1/4 h-56 w-56 opacity-40"
        style={{
          background:
            "radial-gradient(circle, #0F172A 0%, rgba(15, 23, 42, 0) 70%)",
        }}
        aria-hidden="true"
      />

      {/* 5-column Frosted Fluted Glass */}
      <div className="ec-fluted-grid relative z-10 h-full w-full">
        <div className="ec-fluted-column h-full" />
        <div className="ec-fluted-column h-full" />
        <div className="ec-fluted-column h-full" />
        <div className="ec-fluted-column h-full" />
        <div className="ec-fluted-column h-full" />
      </div>

      {/* Optional foreground overlay */}
      {children ? (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-8">
          {children}
        </div>
      ) : null}
    </div>
  );
}
