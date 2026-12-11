import { useState } from 'react';
import { ChevronRight, MapPin, Navigation, ShieldCheck } from 'lucide-react';
import type { MealParty } from '../lib/supabase';
import { CAMPUS_ZONES } from '../data/mockData';

interface CampusMapScreenProps {
  parties: MealParty[];
  onSelectParty: (party: MealParty) => void;
}

export function CampusMapScreen({ parties, onSelectParty }: CampusMapScreenProps) {
  const [selectedZoneId, setSelectedZoneId] = useState<string>('7호관 앞');

  const activeZone = CAMPUS_ZONES.find((z) => z.id === selectedZoneId) ?? CAMPUS_ZONES[0];
  const zoneParties = parties.filter((p) => p.campus_zone === selectedZoneId);

  return (
    <div className="flex-1 flex flex-col bg-[#F8F9FB] overflow-hidden">
      {/* Header */}
      <header className="shrink-0 bg-white px-5 h-12 flex items-center justify-between border-b border-slate-100">
        <div>
          <h1 className="text-[16.5px] font-extrabold text-[#111827] tracking-tight">
            캠퍼스 안전 집결지 맵
          </h1>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#059669] text-[11px] font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          CCTV 안심존
        </span>
      </header>

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3.5 pb-6 space-y-3.5">
        {/* Interactive Campus Map Canvas */}
        <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-3 space-y-3">
          <div className="relative h-60 rounded-xl bg-[#EEF2F7] border border-slate-200/80 overflow-hidden select-none">
            {/* Campus Grid Roads */}
            <div className="absolute inset-y-0 left-[46%] w-4 bg-[#E1E7F0]" />
            <div className="absolute inset-x-0 top-[52%] h-4 bg-[#E1E7F0]" />
            <div className="absolute inset-x-0 bottom-[20%] h-3 bg-[#E5EAF2]" />

            {/* Campus Buildings */}
            <div className="absolute left-4 top-4 px-2.5 py-1 rounded-lg bg-white/90 border border-slate-200 text-[10.5px] font-semibold text-[#6B7280]">
              학생회관
            </div>
            <div className="absolute right-4 top-4 px-2.5 py-1 rounded-lg bg-white/90 border border-slate-200 text-[10.5px] font-semibold text-[#6B7280]">
              인하공전 7호관
            </div>
            <div className="absolute right-4 bottom-3 px-2.5 py-1 rounded-lg bg-white/90 border border-slate-200 text-[10.5px] font-semibold text-[#6B7280]">
              인하대 생활관
            </div>

            {/* Interactive Zone Pins */}
            {CAMPUS_ZONES.map((zone) => {
              const count = parties.filter((p) => p.campus_zone === zone.id).length;
              const isSelected = selectedZoneId === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setSelectedZoneId(zone.id)}
                  style={{ left: `${zone.mapX}%`, top: `${zone.mapY}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group z-10"
                >
                  <div
                    className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold shadow-md transition-all whitespace-nowrap flex items-center gap-1 ${
                      isSelected
                        ? 'bg-[#4F46E5] text-white scale-105'
                        : 'bg-white text-[#111827] border border-slate-200 hover:border-[#4F46E5]'
                    }`}
                  >
                    <span>{zone.label}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[9.5px] tabular-nums ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-[#EEF2FF] text-[#4F46E5]'
                      }`}
                    >
                      {count}
                    </span>
                  </div>
                  <div
                    className={`mt-1 w-3 h-3 rounded-full ring-2 ring-white shadow ${
                      isSelected ? 'bg-[#F95B33]' : 'bg-[#4F46E5]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Selected Zone Detail Bar */}
          <div className="rounded-xl bg-[#F4F5FF] p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#111827]">
                <MapPin className="w-3.5 h-3.5 text-[#4F46E5] shrink-0" />
                <span className="truncate">{activeZone.spotTitle}</span>
              </div>
              <p className="text-[11px] text-[#4F46E5] font-medium mt-0.5">
                현재 위치에서 도보 {activeZone.walkMinutes}분 · {activeZone.safetyNote}
              </p>
            </div>
            <Navigation className="w-4 h-4 text-[#4F46E5] shrink-0" />
          </div>
        </section>

        {/* Zone Quick Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {CAMPUS_ZONES.map((zone) => {
            const active = selectedZoneId === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => setSelectedZoneId(zone.id)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#4F46E5] text-white'
                    : 'bg-white border border-slate-200 text-[#4B5563]'
                }`}
              >
                {zone.label}
              </button>
            );
          })}
        </div>

        {/* Parties at Selected Zone */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-bold text-[#111827]">
              {activeZone.label} 근처 진행 중인 모임
            </h2>
            <span className="text-[12px] font-bold text-[#4F46E5] tabular-nums">
              {zoneParties.length}건
            </span>
          </div>

          {zoneParties.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-100 p-6 text-center text-[12.5px] text-[#6B7280]">
              이 집결지에는 아직 열린 모임이 없어요. 다른 구역을 눌러보세요!
            </div>
          ) : (
            zoneParties.map((party) => (
              <button
                key={party.id}
                type="button"
                onClick={() => onSelectParty(party)}
                className="w-full text-left rounded-2xl bg-white border border-slate-100 shadow-xs p-3.5 flex items-center justify-between gap-3 hover:border-indigo-200 transition-colors cursor-pointer"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-[10.5px] font-bold">
                      {party.meeting_type}
                    </span>
                    <span className="text-[11px] font-bold text-[#EA4C23] tabular-nums">
                      {party.current_members}/{party.max_members}명
                    </span>
                  </div>
                  <p className="text-[13.5px] font-bold text-[#111827] truncate">{party.title}</p>
                  <p className="text-[11.5px] text-[#6B7280] tabular-nums">
                    1인 {party.price_per_person_krw.toLocaleString('ko-KR')}원 · {party.meet_time}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
