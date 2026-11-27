import React from "react";

export default function ResourceTagList({ tags = [], title }) {
  if (tags.length === 0) return null;

  return (
    <div className="mt-14">
      <h3 className="font-serif text-[30px] md:text-[40px] m-0 mb-5 tracking-[-.02em] text-[#2b2724]">
        {title}
      </h3>

      <div className="flex flex-wrap gap-3">
        {tags.map((tag, index) => (
          <span
            key={`${tag}-${index}`}
            style={{ animationDelay: `${(index + 1) * 0.2}s` }}
            className="bg-[#e8ddcd] text-[#2b2724] rounded-full px-6 py-3 text-[15px] md:text-[16px] font-semibold cursor-pointer transition-[background,color] duration-200 hover:bg-[#b4553a] hover:text-[#fbf7f2] [animation:ed-pop_.6s_both]"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}