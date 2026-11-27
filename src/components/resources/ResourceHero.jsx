import React from "react";
import { ArrowLeft } from "lucide-react";

export default function ResourceHero({ image, title, badges = [], backLabel, onBack }) {
  return (
    <div className="relative h-[460px] md:h-[780px] overflow-hidden">
      <img
        src={image}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover [animation:ed-zoom_9s_ease-out_both]"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(43,39,36,.35) 0%, rgba(43,39,36,.15) 35%, rgba(43,39,36,.82) 100%)"
        }}
      />

      <div className="relative h-full px-5 pt-5 pb-8 md:px-16 md:pt-9 md:pb-14 flex flex-col justify-between">
        <button
          type="button"
          onClick={onBack}
          className="self-start inline-flex items-center gap-2 bg-[#fbf7f2] text-[#2b2724] border-0 rounded-full px-[18px] md:px-[22px] py-[11px] text-[12px] md:text-[14px] font-semibold tracking-[.06em] uppercase cursor-pointer transition-[background,color,box-shadow] duration-200 hover:bg-[#b4553a] hover:text-[#fbf7f2] active:shadow-[inset_0_2px_6px_rgba(0,0,0,.25)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#b4553a] focus-visible:outline-offset-[3px] [animation:ed-rise_.8s_.1s_both]"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={2.5} />
          {backLabel}
        </button>

        <div>
          <div className="flex flex-wrap gap-2.5 mb-[26px] [animation:ed-rise_.8s_.3s_both]">
            {badges.map((badge) => (
              <span
                key={badge.label}
                className={
                  badge.filled
                    ? "bg-[#b4553a] text-[#fbf7f2] text-[11px] md:text-[13px] font-bold tracking-[.14em] uppercase px-3 md:px-4 py-2 md:py-[9px] rounded-[2px]"
                    : "bg-transparent border border-[#fbf7f2] text-[#fbf7f2] text-[11px] md:text-[13px] font-bold tracking-[.14em] uppercase px-3 md:px-4 py-2 md:py-[9px] rounded-[2px]"
                }
              >
                {badge.label}
              </span>
            ))}
          </div>

          <h1 className="font-serif font-bold text-[38px] md:text-[112px] leading-[.98] tracking-[-.035em] text-[#fbf7f2] m-0 max-w-[1060px] [text-shadow:0_4px_30px_rgba(0,0,0,.35)] [animation:ed-rise_1s_.5s_both]">
            {title}
          </h1>
        </div>
      </div>
    </div>
  );
}