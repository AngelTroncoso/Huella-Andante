import { useState } from "react";
import { Story } from "../types";

interface BookCoverProps {
  story: Pick<Story, "title" | "author" | "sector" | "accessionCode" | "coverImage" | "coverPalette">;
  className?: string;
}

export default function BookCover({ story, className = "" }: BookCoverProps) {
  const [imgError, setImgError] = useState(false);

  if (story.coverImage && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#EDF2F8] ${className}`}>
        <img
          src={story.coverImage}
          alt={`Portada de ${story.title}`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
          aria-hidden="true"
        />
        <div className="absolute inset-x-3 bottom-3 text-left text-[#F7F9FC]">
          <p className="font-mono-tabular text-[10px] tracking-widest uppercase opacity-85">
            {story.accessionCode}
          </p>
          <p className="mt-0.5 font-display text-sm font-semibold leading-snug line-clamp-2">
            {story.title}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden p-4 ${className}`}
      style={{
        backgroundColor: story.coverPalette.bg,
        color: story.coverPalette.ink,
      }}
    >
      {/* Subtle archival geometric frame */}
      <div
        className="pointer-events-none absolute inset-2.5 border border-current opacity-20"
        aria-hidden="true"
      />
      <svg
        viewBox="0 0 160 60"
        className="pointer-events-none absolute right-0 top-1/2 w-full -translate-y-1/2 opacity-15"
        aria-hidden="true"
      >
        <path
          d="M0 50 L36 22 L68 38 L108 10 L160 44"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-2 text-[10px] uppercase tracking-widest opacity-80">
        <span className="font-mono-tabular">{story.accessionCode}</span>
        <span className="truncate">{story.sector}</span>
      </div>

      <div className="relative z-10 my-auto py-3">
        <div
          className="mb-2.5 h-0.5 w-8"
          style={{ backgroundColor: story.coverPalette.accent }}
        />
        <h4 className="font-display text-base font-semibold leading-snug text-balance">
          {story.title}
        </h4>
      </div>

      <div className="relative z-10 border-t border-current/20 pt-2">
        <p className="truncate text-[11px] font-medium opacity-85">{story.author}</p>
      </div>
    </div>
  );
}
