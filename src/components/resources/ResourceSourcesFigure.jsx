import React from "react";

export default function ResourceSourcesFigure({ image, title, rows = [] }) {
  if (rows.length === 0) return null;

  return (
    <div className="my-10 md:my-14 md:-mx-[140px] grid grid-cols-1 md:grid-cols-2 bg-white border border-[#e8ddcd] shadow-[0_18px_40px_rgba(43,39,36,.12)]">
      <img
        src={image}
        alt=""
        className="w-full h-full aspect-[4/5] object-cover block"
      />

      <div className="px-8 md:px-10 py-9 md:py-11 flex flex-col justify-center">
        <h3 className="font-serif text-[24px] md:text-[30px] m-0 mb-[22px] tracking-[-.01em] text-[#2b2724]">
          {title}
        </h3>

        {rows.map((row, index) => (
          <div
            key={`${row.label}-${index}`}
            className="flex justify-between items-baseline gap-4 py-4 border-t border-[#e8ddcd] text-[15px] md:text-[18px] text-[#2b2724]"
          >
            <span className="line-clamp-3">{row.label}</span>
            {row.value ? (
              <span className="font-serif text-[18px] md:text-[24px] text-[#b4553a] shrink-0">
                {row.value}
              </span>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}