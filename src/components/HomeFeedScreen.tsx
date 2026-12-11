import { useMemo, useState } from 'react';
import { Bell, ChevronDown, MapPin, Plus, Search, ShieldCheck, X, Zap } from 'lucide-react';
import type { MealParty } from '../lib/supabase';
import { CAMPUS_ZONES } from '../data/mockData';

export type HomeFilter = '전체' | '같이 먹기' | '배달 1/N' | '지금 바로';

interface HomeFeedScreenProps {
  parties: MealParty[];
  onSelectParty: (party: MealParty) => void;
  onOpenCreate: () => void;
}

const FILTERS: HomeFilter[] = ['전체', '같이 먹기', '배달 1/N', '지금 바로'];

export function HomeFeedScreen({
  parties,
  onSelectParty,
  onOpenCreate,
}: HomeFeedScreenProps) {
  const [activeFilter, setActiveFilter] = useState<HomeFilter>('전체');
  const [selectedZone, setSelectedZone] = useState<string>('전체');
  const [showZoneMenu, setShowZoneMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);

  const filteredParties = useMemo(() => {
    return parties.filter((party) => {
      if (selectedZone !== '전체' && party.campus_zone !== selectedZone) {
        return false;
      }
      if (activeFilter === '같이 먹기' && party.meeting_type !== '같이 먹기') {
        return false;
      }
      if (activeFilter === '배달 1/N' && party.meeting_type !== '배달 1/N') {
        return false;
      }
      if (
        activeFilter === '지금 바로' &&
        !party.urgency_badge.includes('지금 바로') &&
        !party.meet_time.includes('지금 바로') &&
        !party.urgency_badge.includes('1자리')
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hit =
          party.title.toLowerCase().includes(q) ||
          party.category.toLowerCase().includes(q) ||
          party.campus_zone.toLowerCase().includes(q) ||
          party.host_department.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [parties, activeFilter, selectedZone, searchQuery]);

  const getUrgencyStyle = (badge: string) => {
    if (badge.includes('1자리') || badge.includes('마감 임박')) {
      return 'bg-[#FF5733] text-white';
    }
    if (badge.includes('지금 바로')) {
      return 'bg-[#E6F9F0] text-[#059669]';
    }
    return 'bg-[#FFF0EC] text-[#EA4C23]';
  };

  return (
    <div className="relative flex-1 flex flex-col bg-[#F8F9FB] overflow-hidden">
      {/* Top Location Header */}
      <header className="shrink-0 bg-white px-4 py-2.5 flex items-center justify-between border-b border-slate-100 relative z-20">
        <button
          type="button"
          onClick={() => setShowZoneMenu((prev) => !prev)}
          className="flex items-center gap-1.5 min-h-[36px] text-left cursor-pointer group"
        >
          <MapPin className="w-4 h-4 text-[#4F46E5] fill-[#4F46E5]/15 shrink-0" />
          <span className="text-[15.5px] font-bold text-[#111827] tracking-tight truncate max-w-[210px]">
            {selectedZone === '전체'
              ? '인하공전 · 용현동 자취촌'
              : `인하공전 · ${selectedZone}`}
          </span>
          <ChevronDown className="w-4 h-4 text-[#6B7280] group-hover:text-[#111827] transition-colors shrink-0" />
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="모임 검색"
            onClick={() => setShowSearch((prev) => !prev)}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#111827] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Search className="w-[19px] h-[19px] stroke-[2]" />
          </button>
          <button
            type="button"
            aria-label="실시간 알림"
            onClick={() => setShowNotifications((prev) => !prev)}
            className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#111827] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Bell className="w-[19px] h-[19px] stroke-[2]" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#F95B33] ring-2 ring-white" />
          </button>
        </div>

        {/* Zone Switcher Dropdown */}
        {showZoneMenu && (
          <div className="absolute left-4 top-12 w-60 rounded-2xl bg-white border border-slate-200 shadow-xl p-1.5 z-30">
            <button
              type="button"
              onClick={() => {
                setSelectedZone('전체');
                setShowZoneMenu(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-[13px] font-semibold cursor-pointer ${
                selectedZone === '전체'
                  ? 'bg-[#EEF2FF] text-[#4F46E5]'
                  : 'text-[#374151] hover:bg-slate-50'
              }`}
            >
              인하공전 · 용현동 자취촌 전체
            </button>
            {CAMPUS_ZONES.map((zone) => (
              <button
                key={zone.id}
                type="button"
                onClick={() => {
                  setSelectedZone(zone.id);
                  setShowZoneMenu(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-[13px] font-medium cursor-pointer flex items-center justify-between ${
                  selectedZone === zone.id
                    ? 'bg-[#EEF2FF] text-[#4F46E5] font-semibold'
                    : 'text-[#374151] hover:bg-slate-50'
                }`}
              >
                <span>{zone.label}</span>
                <span className="text-[11px] text-slate-400">도보 {zone.walkMinutes}분</span>
              </button>
            ))}
          </div>
        )}

        {/* Notifications Popover */}
        {showNotifications && (
          <div className="absolute right-4 top-12 w-72 rounded-2xl bg-white border border-slate-200 shadow-xl p-3.5 z-30 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#111827]">방금 도착한 공강 알림</span>
              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-[12px]">
              <div className="p-2.5 rounded-xl bg-[#FFF4F0] text-[#C83214]">
                <p className="font-semibold">탕화쿵푸 마라탕 1/N 마감 8분 전</p>
                <p className="text-[11px] opacity-80 mt-0.5">7호관 앞 · 마지막 1자리 남았어요</p>
              </div>
              <div className="p-2.5 rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                <p className="font-semibold">이번 주 배달비 절약 랭킹 상위 12%</p>
                <p className="text-[11px] opacity-80 mt-0.5">지금까지 총 68,500원 아꼈어요</p>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Inline Search Bar */}
      {showSearch && (
        <div className="shrink-0 bg-white px-4 pb-2.5 pt-1 border-b border-slate-100">
          <div className="flex items-center gap-2 bg-[#F3F4F6] rounded-xl px-3 h-9">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="마라탕, 엽기떡볶이, 7호관 등 검색"
              className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Scrollable Feed */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3 pb-24 space-y-3">
        {/* Live Savings Flash Banner */}
        <div className="rounded-2xl bg-[#FFF4F0] border border-[#FFDCD0] px-3.5 py-2.5 flex items-center gap-2.5">
          <Zap className="w-4 h-4 text-[#F95B33] fill-[#F95B33] shrink-0" />
          <p className="text-[12.5px] font-semibold text-[#C83214] leading-snug">
            방금 7호관 앞에서 &apos;마라탕 1/N&apos; 성사! (배달비 2,600원 절약)
          </p>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#4F46E5] text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-[#4B5563] hover:border-slate-300'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        {/* Party Cards */}
        {filteredParties.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-100 p-8 text-center space-y-2">
            <p className="text-[14px] font-bold text-[#111827]">
              조건에 맞는 공강 한끼 모임이 없어요
            </p>
            <p className="text-[12.5px] text-[#6B7280]">
              지금 바로 첫 모임을 열어 학우들과 배달비를 나눠보세요!
            </p>
            <button
              type="button"
              onClick={onOpenCreate}
              className="mt-2 inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#F95B33] text-white text-[12.5px] font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              방 만들기
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredParties.map((party) => {
              const tags =
                party.tags && party.tags.length > 0
                  ? party.tags
                  : [party.meeting_type === '배달 1/N' ? '#배달 1/N 전용' : '#수다 환영'];
              const walkMin = party.walk_minutes ?? 3;
              const partyCount = party.host_party_count ?? 8;
              const isFull = party.current_members >= party.max_members;

              return (
                <article
                  key={party.id}
                  onClick={() => onSelectParty(party)}
                  className="rounded-2xl bg-white border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_18px_rgba(79,70,229,0.08)] hover:border-indigo-100 p-4 space-y-2.5 transition-all cursor-pointer active:scale-[0.99]"
                >
                  {/* Top Badges Row */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-[11px] font-bold whitespace-nowrap">
                      {party.meeting_type}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap tabular-nums ${
                        isFull
                          ? 'bg-slate-200 text-slate-600'
                          : getUrgencyStyle(party.urgency_badge)
                      }`}
                    >
                      {isFull ? '모집 완료' : party.urgency_badge}
                    </span>
                  </div>

                  {/* Title */}
                  <h2 className="text-[15.5px] font-bold text-[#111827] leading-snug tracking-tight">
                    {party.title}
                  </h2>

                  {/* Style Tags */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full bg-[#F3F4F6] text-[#6B7280] text-[11px] font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Price & Savings Row */}
                  <div className="flex items-center gap-2 pt-0.5">
                    <span className="text-[16px] font-extrabold text-[#111827] tabular-nums">
                      {party.meeting_type === '배달 1/N' ? '1인 예상 ' : '1인 '}
                      {party.price_per_person_krw.toLocaleString('ko-KR')}원
                    </span>
                    {party.saved_delivery_fee_krw > 0 && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0EC] text-[#EA4C23] text-[11px] font-bold tabular-nums">
                        배달비 -{party.saved_delivery_fee_krw.toLocaleString('ko-KR')}원 절약
                      </span>
                    )}
                  </div>

                  {/* Location */}
                  <div className="flex items-center justify-between text-[12px] text-[#6B7280]">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#4F46E5] shrink-0" />
                      <span>
                        {party.campus_zone}{' '}
                        {party.meeting_type === '배달 1/N' ? '픽업' : '집결'} · 도보 {walkMin}분
                      </span>
                    </div>
                    <span className="text-[11.5px] font-semibold text-[#4F46E5] tabular-nums">
                      {party.current_members}/{party.max_members}명
                    </span>
                  </div>

                  {/* Host Trust Footer */}
                  <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[12px] text-[#4B5563]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#4F46E5] fill-[#4F46E5]/10 shrink-0" />
                    <span className="tabular-nums">
                      {party.host_department} · 매너식탁 {party.host_manner_score.toFixed(1)} ({partyCount}회)
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Action Button (+ 방 만들기) */}
      <button
        type="button"
        onClick={onOpenCreate}
        className="absolute right-4 bottom-4 z-20 inline-flex items-center gap-1.5 px-4 py-3 rounded-full bg-[#F95B33] hover:bg-[#E54B24] active:scale-95 text-white text-[13.5px] font-bold shadow-[0_10px_24px_rgba(249,91,51,0.35)] transition-all cursor-pointer"
      >
        <Plus className="w-4 h-4 stroke-[2.6]" />
        <span>방 만들기</span>
      </button>
    </div>
  );
}
