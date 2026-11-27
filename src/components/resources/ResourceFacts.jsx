import React from "react";

export default function ResourceFacts({ cells = [] }) {
  if (cells.length === 0) return null;

  return (
    <div
      className="grid bg-[#2b2724] text-[#fbf7f2]"
      style={{ gridTemplateColumns: `repeat(${cells.length}, minmax(0, 1fr))` }}
    >
      {cells.map((cell, index) => (
        <div
          key={`${cell.value}-${index}`}
          className="px-4 py-5 md:px-16 md:py-[34px] border-r border-[rgba(251,247,242,.18)] last:border-r-0 flex items-baseline gap-2 md:gap-3.5"
        >
          <b className="font-serif text-[26px] md:text-[76px] leading-none font-bold text-[#e8a58c] tracking-[-.03em]">
            {cell.value}
          </b>
          {cell.label && (
            <span className="text-[10px] md:text-[15px] tracking-[.14em] uppercase text-[#e8ddcd]">
              {cell.label}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}