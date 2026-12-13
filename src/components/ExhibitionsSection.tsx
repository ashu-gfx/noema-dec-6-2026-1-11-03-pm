import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { ExhibitionItem } from '../data/studioData';

interface ExhibitionsSectionProps {
  exhibitions: ExhibitionItem[];
}

export function ExhibitionsSection({ exhibitions }: ExhibitionsSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(exhibitions[0]?.id ?? null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section
      id="exhibitions"
      aria-labelledby="exhibitions-heading"
      className="relative z-10 bg-[#040a1b] border-t border-white/10 py-24 md:py-32 px-5 sm:px-7 md:px-9"
    >
      <div className="max-w-[1360px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-white/10">
          <div>
            <p className="text-[12px] text-[#8da9d8] tracking-[0.04em] mb-3">
              Public Presentations · Galleries &amp; Institutions
            </p>
            <h2
              id="exhibitions-heading"
              className="font-serif font-light text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.06] text-white"
            >
              Exhibitions
            </h2>
          </div>
          <p className="text-[14px] leading-[1.6] text-[#a9bad8] max-w-[42ch]">
            Our research frequently steps off the browser and into raw-concrete galleries,
            translating procedural light into physical presence.
          </p>
        </div>

        <div className="divide-y divide-white/10">
          {exhibitions.map((item) => {
            const isOpen = expandedId === item.id;
            return (
              <div key={item.id} className="py-6">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedId(isOpen ? null : item.id)}
                  className="w-full text-left grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline group py-1"
                >
                  <span className="md:col-span-1 text-[13px] text-[#8da9d8] tabular-nums">
                    {item.year}
                  </span>
                  <span className="md:col-span-5 font-serif text-[1.45rem] md:text-[1.65rem] font-normal text-white group-hover:text-[#cfe2ff] transition-colors leading-snug">
                    {item.title}
                  </span>
                  <span className="md:col-span-3 text-[13px] text-[#c8d6ee]">
                    {item.venue} · {item.city}
                  </span>
                  <span className="md:col-span-3 flex items-center justify-between md:justify-end gap-4 text-[12.5px] text-[#8da9d8] tabular-nums">
                    <span>{item.dates}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-white/70 transition-transform duration-200 shrink-0 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                </button>

                {isOpen && (
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <div className="md:col-start-2 md:col-span-4">
                      <div className="aspect-[16/10] rounded-[4px] overflow-hidden border border-white/10 bg-[#020612]">
                        {!failedImages[item.id] ? (
                          <img
                            src={item.image}
                            alt={`${item.title} at ${item.venue}`}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({
                                ...prev,
                                [item.id]: true,
                              }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-[#0a2254] to-[#020612]" />
                        )}
                      </div>
                    </div>
                    <div className="md:col-span-6 space-y-2.5">
                      <p className="text-[12px] text-[#8da9d8]">
                        Medium · {item.medium}
                      </p>
                      <p className="text-[14.5px] leading-[1.65] text-[#d2def2] max-w-[54ch]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
