import React from "react";

export default function ResourcePullQuote({ children }) {
  if (!children) return null;

  return (
    <div className="my-10 md:my-16 md:-mx-[140px] px-6 md:px-14 py-8 md:py-11 bg-[#e8ddcd] border-l-8 border-[#b4553a] font-serif text-[24px] md:text-[42px] leading-[1.2] tracking-[-.02em] text-[#2b2724]">
      {children}
    </div>
  );
}