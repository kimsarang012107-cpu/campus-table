import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  Flag,
  MapPin,
  PiggyBank,
  Plus,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import type { MealParty } from '../lib/supabase';
import { CAMPUS_ZONES } from '../data/mockData';

interface PartyDetailScreenProps {
  party: MealParty;
  isJoined: boolean;
  onBack: () => void;
  onJoinParty: (party: MealParty) => Promise<void>;
  onOpenChat: (party: MealParty) => void;
  onNotify: (msg: string) => void;
}

const DETAIL_ZONES = ['7호관 앞', '학생회관 로비', '기숙사 로비', '정문 CU 앞'];

export function PartyDetailScreen({
  party,
  isJoined,
  onBack,
  onJoinParty,
  onOpenChat,
  onNotify,
}: PartyDetailScreenProps) {
  const [selectedZone, setSelectedZone] = useState<string>(
    DETAIL_ZONES.includes(party.campus_zone) ? party.campus_zone : '7호관 앞',
  );
  const [secondsLeft, setSecondsLeft] = useState(8 * 60 + 15);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const zoneMeta =
    CAMPUS_ZONES.find((z) => z.id === selectedZone) ?? CAMPUS_ZONES[0];

  const isDelivery = party.meeting_type === '배달 1/N';
  const savedFee = party.saved_delivery_fee_krw > 0 ? party.saved_delivery_fee_krw : 3000;
  const splitPrice = isDelivery
    ? party.price_per_person_krw + 1000
    : party.price_per_person_krw;
  const soloPrice = splitPrice + savedFee;
  const isFull = party.current_members >= party.max_members;
  const remainingSeats = Math.max(0, party.max_members - party.current_members);

  const handleJoinClick = async () => {
    if (isJoined) {
      onOpenChat(party);
      return;
    }
    if (isFull) {
      onNotify('이미 정원이 모두 찼어요. 다른 모임을 확인해 보세요!');
      return;
    }
    setIsSubmitting(true);
    await onJoinParty(party);
    setIsSubmitting(false);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F8F9FB] overflow-hidden">
      {/* Top Bar */}
      <header className="shrink-0 bg-white px-4 h-12 flex items-center justify-between border-b border-slate-100">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로 가기"
          className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-[#111827] hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h1 className="text-[15.5px] font-bold text-[#111827]">모집 상세</h1>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            aria-label="모임 링크 공유"
            onClick={() => onNotify('모임 초대 링크가 클립보드에 복사되었습니다!')}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#374151] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Share2 className="w-[18px] h-[18px]" />
          </button>
          <button
            type="button"
            aria-label="신고하기"
            onClick={() => onNotify('안전한 캠퍼스 모임을 위해 신고 내역이 접수되었습니다.')}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#374151] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Flag className="w-[18px] h-[18px]" />
          </button>
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3.5 pb-32 space-y-3">
        {/* Card 1: Party Summary */}
        <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-[11px] font-bold">
              {party.meeting_type}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FF5733] text-white text-[11px] font-bold tabular-nums">
              <Clock className="w-3 h-3" />
              주문 마감 {mins}분 {secs}초 전
            </span>
          </div>

          <h2 className="text-[17px] font-extrabold text-[#111827] leading-snug tracking-tight">
            {party.title}
          </h2>

          <div className="flex items-center justify-between pt-0.5">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {Array.from({ length: party.current_members }).map((_, idx) => (
                  <div
                    key={idx}
                    className="w-8 h-8 rounded-full bg-[#EEF2FF] border-2 border-white flex items-center justify-center text-[11px] font-bold text-[#4F46E5]"
                  >
                    {idx === 0 ? '장' : `학${idx}`}
                  </div>
                ))}
              </div>
              {!isFull && (
                <button
                  type="button"
                  onClick={handleJoinClick}
                  aria-label="참여 자리"
                  className="w-8 h-8 rounded-full border-[1.5px] border-dashed border-[#818CF8] flex items-center justify-center text-[#4F46E5] hover:bg-[#EEF2FF] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </div>

            <span className="text-[12.5px] font-bold text-[#4F46E5] tabular-nums">
              현재 {party.current_members}/{party.max_members}명 참여 중
            </span>
          </div>
        </section>

        {/* Card 2: Behavioral Economics Price Comparison */}
        <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-[#F8F9FB] border border-slate-200/80 p-3 space-y-1">
              <p className="text-[11.5px] font-medium text-[#6B7280]">혼자 주문 시</p>
              <p className="text-[18px] font-extrabold text-[#374151] line-through decoration-[#6B7280]/70 tabular-nums">
                {soloPrice.toLocaleString('ko-KR')}원
              </p>
              <p className="text-[11px] text-[#6B7280] tabular-nums">
                (배달비 4,000원)
              </p>
            </div>

            <div className="rounded-xl bg-[#FFF4F0] border border-[#FFDCD0] p-3 space-y-1">
              <p className="text-[11.5px] font-bold text-[#EA4C23]">공강 한끼 1/N 시</p>
              <p className="text-[18px] font-extrabold text-[#111827] tabular-nums">
                {splitPrice.toLocaleString('ko-KR')}원
              </p>
              <p className="text-[11px] font-semibold text-[#EA4C23] tabular-nums">
                (배달비 1,000원)
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#FFF4F0] py-2.5 px-3 flex items-center justify-center gap-1.5 text-[#EA4C23]">
            <PiggyBank className="w-4 h-4 shrink-0" />
            <span className="text-[12.5px] font-bold tabular-nums">
              혼자 먹을 때보다 {savedFee.toLocaleString('ko-KR')}원 즉시 절약!
            </span>
          </div>
        </section>

        {/* Card 3: Campus Safe Meetup Map */}
        <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[14.5px] font-bold text-[#111827]">
              캠퍼스 안전 집결지
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-[11px] font-bold tabular-nums">
              현재 위치에서 도보 {zoneMeta.walkMinutes}분
            </span>
          </div>

          {/* Stylized Interactive Campus Map */}
          <div className="relative h-32 rounded-xl bg-[#F1F4F9] border border-slate-200/80 overflow-hidden select-none">
            {/* Campus roads */}
            <div className="absolute inset-y-0 left-[46%] w-3 bg-[#E3E8F2]" />
            <div className="absolute inset-x-0 top-[54%] h-3 bg-[#E3E8F2]" />
            {/* Dashed path */}
            <svg className="absolute inset-0 w-full h-full" aria-hidden="true">
              <line
                x1="28%"
                y1="42%"
                x2={`${zoneMeta.mapX}%`}
                y2={`${zoneMeta.mapY}%`}
                stroke="#C7D2FE"
                strokeWidth="3"
                strokeDasharray="4 4"
              />
            </svg>

            {/* Building labels */}
            <div className="absolute left-5 top-3.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200/80 shadow-xs text-[11px] font-semibold text-[#4B5563]">
              학생회관
            </div>
            <div className="absolute right-4 top-3.5 px-3 py-1.5 rounded-lg bg-[#EEF2FF] border-[1.5px] border-[#4F46E5] shadow-xs text-[11px] font-bold text-[#4F46E5]">
              인하공전 7호관
            </div>
            <div className="absolute right-5 bottom-2.5 px-3 py-1 rounded-lg bg-white border border-slate-200/80 shadow-xs text-[10.5px] font-medium text-[#6B7280]">
              본관 광장
            </div>

            {/* Active Marker & Dark Tooltip */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-200"
              style={{ left: `${zoneMeta.mapX}%`, top: `${zoneMeta.mapY}%` }}
            >
              <div className="relative flex flex-col items-center">
                <div className="w-7 h-7 rounded-full bg-[#10B981]/25 flex items-center justify-center">
                  <div className="w-3.5 h-3.5 rounded-full bg-[#4F46E5] ring-2 ring-white shadow" />
                </div>
                <div className="mt-1 px-3 py-1 rounded-full bg-[#1F2430] text-white text-[10.5px] font-semibold whitespace-nowrap shadow-md">
                  {selectedZone === '7호관 앞' ? '7호관 앞 1층 벤치' : zoneMeta.label}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[13.5px] font-bold text-[#111827]">
            <MapPin className="w-4 h-4 text-[#4F46E5] shrink-0" />
            <span>{zoneMeta.spotTitle}</span>
          </div>

          <div className="rounded-xl bg-[#ECFDF5] px-3 py-2 flex items-center gap-1.5 text-[#059669]">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="text-[11.5px] font-semibold">{zoneMeta.safetyNote}</span>
          </div>

          {/* Zone Selector Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {DETAIL_ZONES.map((zone) => {
              const active = selectedZone === zone;
              return (
                <button
                  key={zone}
                  type="button"
                  onClick={() => setSelectedZone(zone)}
                  className={`px-3 py-1.5 rounded-full text-[11.5px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EEF2FF] text-[#4F46E5] border border-[#C7D2FE]'
                      : 'bg-[#F3F4F6] text-[#4B5563] hover:bg-slate-200/70'
                  }`}
                >
                  {zone}
                </button>
              );
            })}
          </div>
        </section>

        {/* Card 4: Host Manner Score */}
        <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#EEF2FF] to-[#E0E7FF] border border-[#C7D2FE] flex items-center justify-center text-[13px] font-extrabold text-[#4F46E5] shrink-0">
              {party.host_department.slice(0, 2)}
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[14.5px] font-bold text-[#111827]">
                  {party.host_department}학번
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-[10.5px] font-bold">
                  웹메일 인증 완료
                </span>
              </div>
              <p className="text-[12px] text-[#6B7280] tabular-nums">
                매너식탁 {party.host_manner_score.toFixed(1)} / 5.0 · 약속 준수율 98% · 노쇼 0회
              </p>
            </div>
          </div>

          <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#4F46E5]"
              style={{ width: `${Math.min(100, (party.host_manner_score / 5) * 100)}%` }}
            />
          </div>

          <div className="rounded-xl bg-[#F8F9FB] px-3 py-2.5 text-[12px] font-medium text-[#4B5563]">
            #배달 1/N 전용 · 픽업 후 바로 해산
          </div>
        </section>

        {/* Trust Checklist Footer */}
        <div className="flex items-center justify-center gap-1.5 text-[11.5px] text-[#4B5563] py-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
          <span>재학생 100% 인증 · 1/N 자동 정산 · 마감 10분 전 무료 취소</span>
        </div>
      </div>

      {/* Bottom Sticky Urgency + CTA */}
      <div className="shrink-0 bg-white border-t border-slate-100 shadow-[0_-8px_24px_rgba(15,23,42,0.06)]">
        <div className="bg-[#FFF4F0] px-4 py-1.5 flex items-center justify-center gap-1.5 text-[#EA4C23]">
          <Eye className="w-3.5 h-3.5 shrink-0" />
          <span className="text-[11.5px] font-bold tabular-nums">
            {isFull
              ? '모집 정원이 모두 마감되었습니다'
              : `지금 학우 3명이 이 방을 보고 있어요 · ${
                  remainingSeats === 1 ? '마지막 1자리' : `${remainingSeats}자리 남음`
                }`}
          </span>
        </div>
        <div className="px-4 py-3">
          <button
            type="button"
            disabled={isSubmitting || (isFull && !isJoined)}
            onClick={handleJoinClick}
            className="w-full h-[50px] rounded-2xl bg-[#4F46E5] hover:bg-[#4338CA] active:scale-[0.99] disabled:bg-slate-300 text-white text-[14.5px] font-bold shadow-md shadow-[#4F46E5]/20 transition-all cursor-pointer tabular-nums"
          >
            {isSubmitting
              ? '참여 처리 중...'
              : isJoined
                ? '이미 참여 중 · 모임 채팅방으로 이동'
                : isFull
                  ? '모집이 마감되었어요'
                  : `배달비 ${savedFee.toLocaleString('ko-KR')}원 아끼고 참여 신청하기`}
          </button>
          <div className="mt-2.5 flex justify-center">
            <div className="w-28 h-1 rounded-full bg-slate-300/90" />
          </div>
        </div>
      </div>
    </div>
  );
}
