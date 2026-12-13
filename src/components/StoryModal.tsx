import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { StoryArticle } from '../data/studioData';

interface StoryModalProps {
  story: StoryArticle | null;
  onClose: () => void;
}

export function StoryModal({ story, onClose }: StoryModalProps) {
  useEffect(() => {
    if (!story) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [story, onClose]);

  if (!story) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(2,6,18,0.88)] p-4 md:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[760px] max-h-[88vh] overflow-y-auto rounded-[4px] bg-[#060d21] border border-white/15 text-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-[#060d21] border-b border-white/10">
          <div className="flex items-center gap-2 text-[12px] text-[#8da9d8] tabular-nums">
            <span>{story.index}.</span>
            <span>{story.category}</span>
            <span aria-hidden="true">·</span>
            <span>{story.date}</span>
            <span aria-hidden="true">·</span>
            <span>{story.readTime}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close essay"
            className="inline-flex items-center justify-center w-9 h-9 rounded-[4px] text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 md:p-10 space-y-8">
          <div className="space-y-3">
            <h2
              id="story-modal-title"
              className="font-serif font-light text-[clamp(1.9rem,3.5vw,2.9rem)] leading-[1.12] text-white text-balance"
            >
              {story.title}
            </h2>
            <p className="text-[13px] text-[#8da9d8]">By {story.author}</p>
          </div>

          <div className="aspect-[16/9] overflow-hidden rounded-[4px] border border-white/10 bg-[#020612]">
            <img
              src={story.image}
              alt={story.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-5 text-[15.5px] leading-[1.8] text-[#d2def2]">
            {story.body.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
