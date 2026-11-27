import React from "react";

export default function RelatedResourcesGrid({ title, items = [], onOpen }) {
  if (items.length === 0) return null;

  return (
    <div className="bg-[#2b2724] mt-16 md:mt-[84px] px-5 md:px-16 pt-14 md:pt-20 pb-16 md:pb-[90px]">
      <h2 className="font-serif text-[36px] md:text-[72px] leading-none tracking-[-.03em] text-[#fbf7f2] m-0 mb-8 md:mb-11">
        {title}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {items.map((item) => (
          <div
            key={item.id}
            role="button"
            tabIndex={0}
            onClick={() => onOpen(item.id)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onOpen(item.id);
              }
            }}
            className="bg-[#fbf7f2] flex flex-col cursor-pointer transition-shadow [transition-duration:250ms] shadow-[0_10px_26px_rgba(0,0,0,.35)] hover:shadow-[0_18px_40px_rgba(180,85,58,.55)] active:shadow-[inset_0_3px_8px_rgba(0,0,0,.3)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#b4553a] focus-visible:outline-offset-[3px]"
          >
            <img
              src={item.image}
              alt={item.title}
              className="w-full aspect-[4/3] object-cover block"
            />

            <div className="px-[26px] pt-[26px] pb-[30px] flex flex-col gap-4 flex-1">
              <p className="m-0 font-serif text-[22px] md:text-[25px] leading-[1.15] tracking-[-.015em] text-[#2b2724]">
                {item.title}
              </p>
              <i className="self-start not-italic bg-[#b4553a] text-[#fbf7f2] text-[12px] font-bold tracking-[.14em] uppercase px-3 py-[7px] mt-auto">
                {item.typeLabel}
              </i>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}