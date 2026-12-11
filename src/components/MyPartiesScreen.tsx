import { CalendarCheck, MessageSquare, Plus, ShieldCheck } from 'lucide-react';
import type { MealParty } from '../lib/supabase';
import { PAST_SETTLEMENT_HISTORY } from '../data/mockData';

interface MyPartiesScreenProps {
  activeParties: MealParty[];
  onSelectParty: (party: MealParty) => void;
  onOpenChat: (party: MealParty) => void;
  onOpenCreate: () => void;
}

export function MyPartiesScreen({
  activeParties,
  onSelectParty,
  onOpenChat,
  onOpenCreate,
}: MyPartiesScreenProps) {
  return (
    <div className="flex-1 flex flex-col bg-[#F8F9FB] overflow-hidden">
      {/* Header */}
      <header className="shrink-0 bg-white px-5 h-12 flex items-center justify-between border-b border-slate-100">
        <h1 className="text-[16.5px] font-extrabold text-[#111827] tracking-tight">내 모임</h1>
        <button
          type="button"
          onClick={onOpenCreate}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F95B33] text-white text-[11.5px] font-bold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          방 개설
        </button>
      </header>

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3.5 pb-6 space-y-4">
        {/* Participating Parties */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-bold text-[#111827]">참여 중인 공강 한끼</h2>
            <span className="text-[12px] font-bold text-[#4F46E5] tabular-nums">
              {activeParties.length}건
            </span>
          </div>

          {activeParties.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-100 p-6 text-center space-y-2">
              <CalendarCheck className="w-8 h-8 text-[#4F46E5]/50 mx-auto" />
              <p className="text-[13.5px] font-bold text-[#111827]">
                아직 참여한 모임이 없어요
              </p>
              <p className="text-[12px] text-[#6B7280]">
                홈 피드에서 마음에 드는 방에 참여하거나 새 방을 열어보세요!
              </p>
            </div>
          ) : (
            activeParties.map((party) => (
              <div
                key={party.id}
                className="rounded-2xl bg-white border border-slate-100 shadow-xs p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-[11px] font-bold">
                    {party.meeting_type}
                  </span>
                  <span className="text-[11.5px] font-bold text-[#059669] tabular-nums">
                    {party.current_members}/{party.max_members}명 참여 중
                  </span>
                </div>

                <div>
                  <h3 className="text-[14.5px] font-bold text-[#111827] leading-snug">
                    {party.title}
                  </h3>
                  <p className="text-[12px] text-[#6B7280] mt-1 tabular-nums">
                    {party.campus_zone} · {party.meet_time} · 1인{' '}
                    {party.price_per_person_krw.toLocaleString('ko-KR')}원
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectParty(party)}
                    className="h-9 rounded-xl bg-[#F3F4F6] hover:bg-slate-200/80 text-[#374151] text-[12px] font-bold cursor-pointer"
                  >
                    상세 보기
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenChat(party)}
                    className="h-9 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    채팅 · 1/N 정산
                  </button>
                </div>
              </div>
            ))
          )}
        </section>

        {/* Completed History */}
        <section className="space-y-2.5">
          <h2 className="text-[14px] font-bold text-[#111827]">지난 정산 완료 내역</h2>
          <div className="space-y-2">
            {PAST_SETTLEMENT_HISTORY.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white border border-slate-100 p-3.5 flex items-center justify-between gap-2"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                    <span className="text-[13.5px] font-bold text-[#111827] truncate">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#6B7280]">{item.date}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[13px] font-bold text-[#111827] tabular-nums">
                    {item.amount.toLocaleString('ko-KR')}원
                  </p>
                  <p className="text-[11px] font-bold text-[#EA4C23] tabular-nums">
                    -{item.saved.toLocaleString('ko-KR')}원 절약
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
