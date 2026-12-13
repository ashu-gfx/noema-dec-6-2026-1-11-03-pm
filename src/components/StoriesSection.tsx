import { ArrowUpRight } from 'lucide-react';
import type { StoryArticle } from '../data/studioData';

interface StoriesSectionProps {
  stories: StoryArticle[];
  onSelectStory: (story: StoryArticle) => void;
}

export function StoriesSection({ stories, onSelectStory }: StoriesSectionProps) {
  return (
    <section
      id="stories"
      aria-labelledby="stories-heading"
      className="relative z-10 bg-[#020612] border-t border-white/10 py-24 md:py-32 px-5 sm:px-7 md:px-9"
    >
      <div className="max-w-[1360px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-white/10">
          <div>
            <p className="text-[12px] text-[#8da9d8] tracking-[0.04em] mb-3">
              Journal &amp; Technical Notes
            </p>
            <h2
              id="stories-heading"
              className="font-serif font-light text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.06] text-white"
            >
              Stories
            </h2>
          </div>
          <p className="text-[14px] leading-[1.6] text-[#a9bad8] max-w-[40ch]">
            Reflections on authorship, shader craft, and keeping restraint at the center of
            digital work.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-10">
          {stories.map((story) => (
            <article key={story.id} className="flex flex-col justify-between">
              <button
                type="button"
                onClick={() => onSelectStory(story)}
                aria-label={`Read story: ${story.title}`}
                className="group text-left flex flex-col h-full justify-between pb-6 border-b border-white/10 hover:border-white/35 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2 text-[12px] text-[#8da9d8] tabular-nums">
                    <span>{story.index}.</span>
                    <span>{story.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{story.readTime}</span>
                  </div>
                  <h3 className="mt-4 font-serif font-normal text-[1.6rem] leading-[1.2] text-white group-hover:text-[#cfe2ff] transition-colors text-balance">
                    {story.title}
                  </h3>
                  <p className="mt-3.5 text-[14px] leading-[1.65] text-[#b4c3de]">
                    {story.excerpt}
                  </p>
                </div>

                <div className="mt-8 flex items-center justify-between text-[12px] text-[#9eb4d9]">
                  <span>{story.date}</span>
                  <span className="inline-flex items-center gap-1 text-white/85 group-hover:text-white font-medium">
                    Read Essay
                    <ArrowUpRight
                      className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
