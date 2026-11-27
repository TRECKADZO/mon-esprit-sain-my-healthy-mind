import React from "react";
import { Share2 } from "lucide-react";

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#b4553a] focus-visible:outline-offset-[3px]";

export default function ResourceActions({ action, onShare, shareLabel }) {
  return (
    <div className="flex flex-col sm:flex-row gap-4 mt-12">
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className={`flex-1 inline-flex justify-center items-center gap-2.5 bg-[#b4553a] text-[#fbf7f2] border-0 rounded-[2px] px-[30px] py-[22px] text-[14px] md:text-[16px] font-bold tracking-[.1em] uppercase cursor-pointer transition-[background,box-shadow] duration-200 shadow-[0_8px_20px_rgba(180,85,58,.35)] hover:bg-[#9a432b] active:shadow-[inset_0_3px_8px_rgba(0,0,0,.3)] ${focusRing}`}
        >
          <action.icon className="w-[18px] h-[18px]" strokeWidth={2.5} />
          {action.label}
        </button>
      )}

      <button
        type="button"
        onClick={onShare}
        className={`inline-flex items-center justify-center gap-2.5 bg-transparent text-[#2b2724] border-2 border-[#2b2724] rounded-[2px] px-[30px] py-5 text-[14px] md:text-[16px] font-bold tracking-[.1em] uppercase cursor-pointer transition-[background,color] duration-200 hover:bg-[#2b2724] hover:text-[#fbf7f2] active:shadow-[inset_0_3px_8px_rgba(0,0,0,.35)] ${focusRing}`}
      >
        <Share2 className="w-[18px] h-[18px]" strokeWidth={2.5} />
        {shareLabel}
      </button>
    </div>
  );
}