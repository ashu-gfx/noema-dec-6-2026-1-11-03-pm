import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { formatCetTime } from '../utils/studioLogic';

interface HeaderProps {
  onOpenInquiry: () => void;
  activeSection: string;
}

const NAV_LINKS = [
  { href: '#work', label: 'Work', id: 'work' },
  { href: '#exhibitions', label: 'Exhibitions', id: 'exhibitions' },
  { href: '#stories', label: 'Stories', id: 'stories' },
  { href: '#about', label: 'About', id: 'about' },
];

export function Header({ onOpenInquiry, activeSection }: HeaderProps) {
  const [cetTime, setCetTime] = useState<string>(() => formatCetTime(new Date()));
  const [scrolled, setScrolled] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    const updateClock = () => setCetTime(formatCetTime(new Date()));
    const timer = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleCopyEmail = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText('hello@noema.ai').catch(() => {});
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'bg-[rgba(2,6,18,0.92)] border-b border-white/10'
          : 'bg-gradient-to-b from-[#020510]/70 via-[#020510]/30 to-transparent border-b border-transparent'
      }`}
    >
      <div className="w-full px-5 sm:px-7 md:px-9 h-[58px] md:h-[64px] flex items-center justify-between gap-8 text-[13px] leading-none">
        {/* Left: Brand Wordmark */}
        <div className="flex items-center gap-12 xl:gap-20 min-w-0 shrink-0">
          <a
            href="#top"
            className="font-sans text-[14px] font-semibold tracking-[-0.01em] text-white whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity"
          >
            Noema
          </a>

          {/* Studio Time & Contact (exact match to desktop reference video) */}
          <div className="hidden lg:flex items-center gap-4 text-[12px] text-white/85 whitespace-nowrap shrink-0 tabular-nums">
            <span>{cetTime}</span>
            <button
              type="button"
              onClick={handleCopyEmail}
              title="Copy email address"
              className="text-white/90 hover:text-white transition-colors underline-offset-4 hover:underline whitespace-nowrap shrink-0"
            >
              {copiedEmail ? 'Copied hello@noema.ai' : 'hello@noema.ai'}
            </button>
          </div>
        </div>

        {/* Center-Right: Clean Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-[12.5px] font-medium"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                className={`whitespace-nowrap shrink-0 transition-colors underline-offset-[6px] hover:underline ${
                  isActive ? 'text-white underline' : 'text-white/82 hover:text-white'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Far Right: Primary Action */}
        <button
          type="button"
          onClick={onOpenInquiry}
          className="inline-flex items-center gap-1 text-[13px] md:text-[12.5px] font-medium text-white hover:text-[#cfe2ff] transition-colors whitespace-nowrap shrink-0 py-2"
        >
          <span>Let&apos;s Talk</span>
          <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
