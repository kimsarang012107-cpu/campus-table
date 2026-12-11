import { useState } from 'react';
import {
  ArrowLeft,
  Coffee,
  Fish,
  MapPin,
  PiggyBank,
  Pizza,
  Soup,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react';
import type { NewMealPartyInput } from '../lib/supabase';
import { CAMPUS_ZONES } from '../data/mockData';

interface CreatePartyScreenProps {
  hostEmail: string;
  onBack: () => void;
  onCreateParty: (
    payload: NewMealPartyInput,
    extra: { tags: string[]; walkMinutes: number },
  ) => Promise<void>;
}

const TIME_OPTIONS = ['지금 바로 (15분 내)', '12:00 공강', '13:00 공강', '직접 선택'];

const CATEGORIES = [
  { id: '한식', label: '한식', icon: Utensils, defaultPrice: 9500 },
  { id: '중식/마라', label: '중식/마라', icon: Soup, defaultPrice: 11500 },
  { id: '치킨/피자', label: '치킨/피자', icon: Pizza, defaultPrice: 10500 },
  { id: '분식', label: '분식', icon: UtensilsCrossed, defaultPrice: 7500 },
  { id: '일식', label: '일식', icon: Fish, defaultPrice: 12000 },
  { id: '카페', label: '카페', icon: Coffee, defaultPrice: 5500 },
];

const STYLE_TAGS = ['#조용히 밥만', '#수다 환영', '#배달 1/N 전용'];

export function CreatePartyScreen({
  hostEmail,
  onBack,
  onCreateParty,
}: CreatePartyScreenProps) {
  const [mode, setMode] = useState<'배달 음식 나누기' | '오프라인 같이 먹기'>('배달 음식 나누기');
  const [meetTimeOption, setMeetTimeOption] = useState<string>('지금 바로 (15분 내)');
  const [customTime, setCustomTime] = useState<string>('12:30');
  const [maxMembers, setMaxMembers] = useState<number>(3);
  const [category, setCategory] = useState<string>('중식/마라');
  const [menuMemo, setMenuMemo] = useState<string>('');
  const [pricePerPerson, setPricePerPerson] = useState<number>(11500);
  const [campusZone, setCampusZone] = useState<string>('7호관 앞');
  const [selectedTags, setSelectedTags] = useState<string[]>(['#조용히 밥만', '#배달 1/N 전용']);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isDelivery = mode === '배달 음식 나누기';
  const splitDeliveryFee = Math.round(4000 / maxMembers / 100) * 100;
  const savedDeliveryFee = isDelivery ? Math.max(2000, 4000 - splitDeliveryFee) : 0;

  const handleReset = () => {
    setMode('배달 음식 나누기');
    setMeetTimeOption('지금 바로 (15분 내)');
    setCustomTime('12:30');
    setMaxMembers(3);
    setCategory('중식/마라');
    setMenuMemo('');
    setPricePerPerson(11500);
    setCampusZone('7호관 앞');
    setSelectedTags(['#조용히 밥만', '#배달 1/N 전용']);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleSelectCategory = (catId: string, defaultPrice: number) => {
    setCategory(catId);
    setPricePerPerson(defaultPrice);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const meetingType = isDelivery ? '배달 1/N' : '같이 먹기';
    const finalTime =
      meetTimeOption === '직접 선택'
        ? `${customTime || '12:30'} 공강`
        : meetTimeOption === '지금 바로 (15분 내)'
          ? '지금 바로'
          : meetTimeOption;

    const cleanMemo = menuMemo.trim();
    const generatedTitle = cleanMemo
      ? isDelivery
        ? `${cleanMemo} 1/N 배달 같이 시켜요`
        : `${cleanMemo} 공강 시간 같이 드실 분!`
      : isDelivery
        ? `${campusZone} ${category} 최소주문 1/N 같이 시켜요`
        : `${campusZone} ${category} 같이 드실 학우 구해요!`;

    const zoneInfo = CAMPUS_ZONES.find((z) => z.id === campusZone) ?? CAMPUS_ZONES[0];
    const remaining = maxMembers - 1;
    const urgencyBadge =
      meetTimeOption === '지금 바로 (15분 내)'
        ? '지금 바로'
        : `${remaining}자리 남음 · ${finalTime}`;

    const studentPrefix = hostEmail.split('@')[0] || '23학번';
    const payload: NewMealPartyInput = {
      title: generatedTitle,
      meeting_type: meetingType,
      price_per_person_krw: pricePerPerson,
      saved_delivery_fee_krw: savedDeliveryFee,
      category,
      host_name: `용현동프로자취러(${studentPrefix.slice(-4)})`,
      host_department: '컴퓨터정보과 23',
      host_manner_score: 4.9,
      campus_zone: campusZone,
      meet_time: finalTime,
      current_members: 1,
      max_members: maxMembers,
      urgency_badge: urgencyBadge,
      image_url: null,
    };

    await onCreateParty(payload, {
      tags: selectedTags.length > 0 ? selectedTags : [isDelivery ? '#배달 1/N 전용' : '#수다 환영'],
      walkMinutes: zoneInfo.walkMinutes,
    });
    setIsSubmitting(false);
  };

  return (
    <div className="flex-1 flex flex-col bg-white overflow-hidden">
      {/* Header */}
      <header className="shrink-0 px-4 h-12 flex items-center justify-between border-b border-slate-100 bg-white">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로 가기"
          className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-[#111827] hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h1 className="text-[15.5px] font-bold text-[#111827]">모임 방 만들기</h1>

        <button
          type="button"
          onClick={handleReset}
          className="px-2 py-1 text-[13px] font-medium text-[#6B7280] hover:text-[#111827] transition-colors cursor-pointer"
        >
          초기화
        </button>
      </header>

      {/* Scrollable Form */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3.5 pb-28 space-y-5">
        {/* Mode Segmented Toggle */}
        <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#F3F4F6]">
          {(['오프라인 같이 먹기', '배달 음식 나누기'] as const).map((option) => {
            const active = mode === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setMode(option)}
                className={`h-10 rounded-xl text-[13px] font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#4F46E5] text-white shadow-sm'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>

        {/* Savings Nudge Banner */}
        <div className="rounded-2xl bg-[#FFF4F0] border border-[#FFDCD0] px-3.5 py-2.5 flex items-center gap-2.5 text-[#EA4C23]">
          <PiggyBank className="w-4 h-4 shrink-0" />
          <p className="text-[12px] font-semibold leading-snug">
            {isDelivery
              ? '배달 나누기 방을 열면 평균 2,800원의 배달비를 아낄 수 있어요!'
              : '함께 식사하면 1인분 주문 거절 걱정 없이 든든하게 먹을 수 있어요!'}
          </p>
        </div>

        {/* 공강 및 주문 시간 */}
        <section className="space-y-2.5">
          <h2 className="text-[14px] font-bold text-[#111827]">공강 및 주문 시간</h2>
          <div className="flex flex-wrap gap-2">
            {TIME_OPTIONS.map((opt) => {
              const active = meetTimeOption === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setMeetTimeOption(opt)}
                  className={`px-3.5 py-2 rounded-full text-[12.5px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#4F46E5] text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-[#4B5563] hover:border-slate-300'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {meetTimeOption === '직접 선택' && (
            <div className="pt-1">
              <input
                type="time"
                value={customTime}
                onChange={(e) => setCustomTime(e.target.value)}
                className="h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-[13px] font-semibold text-[#111827] focus:outline-none focus:border-[#4F46E5]"
              />
            </div>
          )}
        </section>

        {/* 모집 인원 (본인 포함) */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-bold text-[#111827]">모집 인원 (본인 포함)</h2>
            <span className="text-[11.5px] font-semibold text-[#4F46E5] tabular-nums">
              {isDelivery
                ? `${maxMembers}명 모이면 1인 배달비 약 ${splitDeliveryFee.toLocaleString('ko-KR')}원`
                : `최대 ${maxMembers}명 함께 식사`}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[2, 3, 4].map((count) => {
              const active = maxMembers === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => setMaxMembers(count)}
                  className={`h-11 rounded-xl text-[13.5px] font-bold transition-all cursor-pointer tabular-nums ${
                    active
                      ? 'bg-[#4F46E5] text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-[#374151] hover:border-slate-300'
                  }`}
                >
                  {count}명
                </button>
              );
            })}
          </div>
        </section>

        {/* 메뉴 카테고리 & 메모 */}
        <section className="space-y-2.5">
          <h2 className="text-[14px] font-bold text-[#111827]">메뉴 카테고리 &amp; 메모</h2>
          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id, cat.defaultPrice)}
                  className={`h-11 rounded-xl px-2 flex items-center justify-center gap-1.5 text-[12.5px] font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#4F46E5] text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-[#374151] hover:border-slate-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{cat.label}</span>
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={menuMemo}
            onChange={(e) => setMenuMemo(e.target.value)}
            placeholder="가게명 또는 원하는 메뉴 (예: 탕화쿵푸 마라탕)"
            className="w-full h-11 px-3.5 rounded-xl bg-[#F8F9FB] border border-slate-200 text-[13px] text-[#111827] placeholder:text-slate-400 focus:outline-none focus:border-[#4F46E5] focus:bg-white transition-colors"
          />

          <div className="flex items-center justify-between gap-2 rounded-xl bg-[#F8F9FB] border border-slate-200/80 px-3.5 py-2">
            <span className="text-[12px] font-medium text-[#6B7280]">1인 예상 금액</span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                step={500}
                min={3000}
                max={50000}
                value={pricePerPerson}
                onChange={(e) => setPricePerPerson(Math.max(3000, Number(e.target.value) || 0))}
                className="w-20 text-right bg-transparent text-[13.5px] font-bold text-[#111827] tabular-nums focus:outline-none"
              />
              <span className="text-[13px] font-semibold text-[#4B5563]">원</span>
            </div>
          </div>
        </section>

        {/* 안전 픽업 / 집결지 선택 */}
        <section className="space-y-2.5">
          <h2 className="text-[14px] font-bold text-[#111827]">안전 픽업 / 집결지 선택</h2>
          <div className="flex flex-wrap gap-2">
            {CAMPUS_ZONES.map((zone) => {
              const active = campusZone === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setCampusZone(zone.id)}
                  className={`inline-flex items-center gap-1 px-3 py-2 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#4F46E5] text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-[#4B5563] hover:border-slate-300'
                  }`}
                >
                  {active && <MapPin className="w-3.5 h-3.5 shrink-0" />}
                  <span>
                    {zone.label} · 도보 {zone.walkMinutes}분
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 식사 성향 태그 */}
        <section className="space-y-2.5">
          <h2 className="text-[14px] font-bold text-[#111827]">식사 성향 태그</h2>
          <div className="flex flex-wrap gap-2">
            {STYLE_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`px-3.5 py-2 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F5F6FF] border-[1.5px] border-[#4F46E5] text-[#4F46E5]'
                      : 'bg-white border border-slate-200 text-[#4B5563] hover:border-slate-300'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom Sticky CTA */}
      <div className="shrink-0 bg-white border-t border-slate-100 px-4 pt-3 pb-3">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleSubmit}
          className="w-full h-[50px] rounded-2xl bg-[#F95B33] hover:bg-[#E54B24] active:scale-[0.99] disabled:opacity-60 text-white text-[15px] font-bold shadow-md shadow-[#F95B33]/25 transition-all cursor-pointer"
        >
          {isSubmitting ? '모임 방 여는 중...' : '공강 한끼 방 오픈하기'}
        </button>
        <div className="mt-2.5 flex justify-center">
          <div className="w-28 h-1 rounded-full bg-slate-300/90" />
        </div>
      </div>
    </div>
  );
}
