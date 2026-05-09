import React, { useState, useEffect } from "react";
import { Drawer } from "vaul";
import { Check, ChevronDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/**
 * MobileSelect – uses a Vaul bottom sheet on mobile, standard Select on desktop.
 *
 * Props mirror shadcn/ui Select:
 *   value, onValueChange, placeholder, disabled, children (SelectItem-like objects)
 *
 * Pass options as an array:
 *   options={[{ value: "foo", label: "Foo" }, ...]}
 *
 * Or pass children normally for desktop only.
 */
export function MobileSelect({
  value,
  onValueChange,
  placeholder = "Select…",
  disabled = false,
  options = [],
  className = "",
}) {
  const [isMobile, setIsMobile] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const selectedLabel = options.find((o) => o.value === value)?.label || value;

  if (!isMobile) {
    // Desktop: standard shadcn Select
    return (
      <Select value={value} onValueChange={onValueChange} disabled={disabled}>
        <SelectTrigger className={className}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  // Mobile: Vaul bottom sheet
  return (
    <Drawer.Root open={open} onOpenChange={setOpen}>
      <Drawer.Trigger asChild>
        <button
          type="button"
          disabled={disabled}
          className={`flex items-center justify-between w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
          style={{ minHeight: 36 }}
        >
          <span className={value ? "text-foreground" : "text-muted-foreground"}>
            {value ? selectedLabel : placeholder}
          </span>
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        </button>
      </Drawer.Trigger>

      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-[9998]" />
        <Drawer.Content
          className="fixed bottom-0 left-0 right-0 z-[9999] bg-white rounded-t-2xl outline-none"
          style={{ paddingBottom: "max(env(safe-area-inset-bottom), 8px)" }}
        >
          {/* Handle */}
          <div className="flex justify-center pt-3 pb-1">
            <div className="w-10 h-1 rounded-full bg-gray-300" />
          </div>

          {/* Options list */}
          <div className="overflow-y-auto" style={{ maxHeight: "60vh" }}>
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onValueChange(opt.value);
                  setOpen(false);
                }}
                className="w-full flex items-center justify-between px-5 py-4 text-left text-sm active:bg-gray-50 border-b border-gray-100 last:border-0"
              >
                <span className={opt.value === value ? "font-semibold text-blue-600" : "text-gray-800"}>
                  {opt.label}
                </span>
                {opt.value === value && <Check className="w-4 h-4 text-blue-600" />}
              </button>
            ))}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}