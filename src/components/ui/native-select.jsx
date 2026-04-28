import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function NativeSelect({
  value,
  onChange,
  options = [],
  placeholder = "Select...",
  label,
  className = "",
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const selected = options.find((o) => o.value === value);

  const handleSelect = (optValue) => {
    onChange(optValue);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(true)}
        className={cn(
          "flex items-center justify-between w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-800 shadow-sm transition-all duration-150 active:scale-[0.98]",
          disabled && "opacity-50 cursor-not-allowed",
          open && "ring-2 ring-blue-400 border-transparent",
          className
        )}
      >
        <span className={selected ? "text-gray-900" : "text-gray-400"}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 z-50 bg-black/40"
              onClick={() => setOpen(false)}
            />

            {isMobile ? (
              <motion.div
                key="sheet"
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", stiffness: 350, damping: 35 }}
                className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-2xl shadow-2xl"
                style={{ paddingBottom: "max(env(safe-area-inset-bottom, 0px), 12px)" }}
              >
                <div className="flex justify-center pt-3 pb-2">
                  <div className="w-10 h-1 bg-gray-300 rounded-full" />
                </div>
                {label && (
                  <div className="flex items-center justify-between px-5 pb-3 border-b border-gray-100">
                    <span className="font-semibold text-gray-900">{label}</span>
                    <button onClick={() => setOpen(false)} className="p-1.5 rounded-full hover:bg-gray-100 active:bg-gray-200">
                      <X className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                )}
                <div className="overflow-y-auto max-h-[60vh] py-2">
                  {options.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelect(opt.value)}
                      className={cn(
                        "w-full flex items-center justify-between px-5 py-3.5 text-left transition-colors active:bg-blue-50",
                        opt.value === value ? "text-blue-600 bg-blue-50/50" : "text-gray-800 hover:bg-gray-50"
                      )}
                    >
                      <span className="text-base font-medium">{opt.label}</span>
                      {opt.value === value && <Check className="w-5 h-5 text-blue-500 flex-shrink-0" />}
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="popover"
                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                transition={{ duration: 0.15 }}
                className="absolute z-50 mt-1 w-full min-w-[180px] bg-white rounded-xl border border-gray-200 shadow-xl overflow-hidden"
                style={{ top: "calc(100% + 4px)", left: 0 }}
              >
                {options.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={cn(
                      "w-full flex items-center justify-between px-4 py-2.5 text-left text-sm transition-colors",
                      opt.value === value ? "text-blue-600 bg-blue-50" : "text-gray-800 hover:bg-gray-50"
                    )}
                  >
                    <span className="font-medium">{opt.label}</span>
                    {opt.value === value && <Check className="w-4 h-4 text-blue-500" />}
                  </button>
                ))}
              </motion.div>
            )}
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default NativeSelect;