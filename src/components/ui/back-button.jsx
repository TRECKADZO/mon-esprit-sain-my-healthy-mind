import React from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Android-style back button.
 * Uses navigate(-1) unless a specific `to` path is provided.
 */
export function BackButton({ to, label, className = "" }) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (to) {
      navigate(to);
    } else {
      navigate(-1);
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className={cn(
        "inline-flex items-center gap-0.5 text-indigo-600 font-medium text-sm active:opacity-50 transition-opacity duration-100 -ml-1 py-1 pr-2 select-none",
        className
      )}
      style={{ WebkitTapHighlightColor: "transparent", touchAction: "manipulation" }}
    >
      <ChevronLeft className="w-5 h-5 flex-shrink-0" strokeWidth={2.5} />
      {label && <span>{label}</span>}
    </button>
  );
}

export default BackButton;