"use client";

interface SelectionCardProps {
  label: string;
  selected: boolean;
  onClick: () => void;
  size?: "sm" | "md";
}

export function SelectionCard({
  label,
  selected,
  onClick,
  size = "md",
}: SelectionCardProps) {
  return (
    <button
      onClick={onClick}
      className={`relative text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.97] ${
        size === "sm" ? "px-4 py-2.5 rounded-lg text-sm" : "px-5 py-3.5 rounded-xl text-base"
      }`}
      style={{
        background: selected ? "rgba(99,102,241,0.06)" : "#FFFFFF",
        border: selected ? "2px solid #6366F1" : "1.5px solid #E7E5E4",
        color: selected ? "#4F46E5" : "#44403C",
        fontWeight: selected ? 600 : 400,
        boxShadow: selected
          ? "0 4px 12px rgba(99,102,241,0.15)"
          : "0 1px 3px rgba(0,0,0,0.04)",
      }}
    >
      {selected && (
        <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center animate-scale-in">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
      )}
      {label}
    </button>
  );
}
