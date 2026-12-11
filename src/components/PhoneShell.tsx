import type { ReactNode } from 'react';
import { Wifi } from 'lucide-react';

interface PhoneShellProps {
  children: ReactNode;
}

export function PhoneShell({ children }: PhoneShellProps) {
  return (
    <div className="min-h-screen w-full bg-[#EAEFF7] md:py-6 md:px-4 flex items-center justify-center">
      {/* 390px centered mobile smartphone frame on desktop, full width on mobile */}
      <div className="relative w-full min-h-screen md:min-h-0 md:w-[390px] md:h-[844px] bg-[#F8F9FB] md:rounded-[42px] md:border-[8px] md:border-[#1B1E28] md:shadow-[0_28px_72px_-16px_rgba(17,24,39,0.28)] flex flex-col overflow-hidden">
        {/* iOS Status Bar */}
        <div className="shrink-0 h-11 px-6 bg-white flex items-center justify-between select-none z-30">
          <span className="text-[14px] font-semibold tracking-tight text-[#111827] tabular-nums">
            9:41
          </span>
          <div className="flex items-center gap-1.5 text-[#111827]">
            {/* Signal bars */}
            <svg width="16" height="11" viewBox="0 0 16 11" fill="none" aria-hidden="true">
              <rect x="0.5" y="7" width="2.5" height="3.5" rx="0.8" fill="currentColor" />
              <rect x="4.5" y="5" width="2.5" height="5.5" rx="0.8" fill="currentColor" />
              <rect x="8.5" y="2.5" width="2.5" height="8" rx="0.8" fill="currentColor" />
              <rect x="12.5" y="0.5" width="2.5" height="10" rx="0.8" fill="currentColor" />
            </svg>
            <Wifi className="w-3.5 h-3.5 stroke-[2.4]" aria-hidden="true" />
            {/* Battery icon */}
            <svg width="24" height="12" viewBox="0 0 24 12" fill="none" aria-hidden="true">
              <rect
                x="0.75"
                y="1.25"
                width="19.5"
                height="9.5"
                rx="2.5"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeOpacity="0.45"
              />
              <rect x="2.2" y="2.7" width="16.5" height="6.6" rx="1.4" fill="currentColor" />
              <path d="M21.5 4.2V7.8C22.2 7.5 22.6 6.8 22.6 6C22.6 5.2 22.2 4.5 21.5 4.2Z" fill="currentColor" fillOpacity="0.5" />
            </svg>
          </div>
        </div>

        {/* App Content */}
        <div className="relative flex-1 flex flex-col overflow-hidden bg-[#F8F9FB]">
          {children}
        </div>
      </div>
    </div>
  );
}
