import { useState } from 'react';
import {
  ChevronRight,
  PiggyBank,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PAST_SETTLEMENT_HISTORY, type UserProfileData } from '../data/mockData';

interface ProfileScreenProps {
  profile: UserProfileData;
  onOpenMyParties: () => void;
  onReverifyEmail: () => void;
  onLogout: () => void;
}

export function ProfileScreen({
  profile,
  onOpenMyParties,
  onReverifyEmail,
  onLogout,
}: ProfileScreenProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>('12월');
  const [activeSheet, setActiveSheet] = useState<
    null | 'history' | 'email' | 'safety' | 'settings'
  >(null);

  const maxMonthlyAmount = Math.max(...profile.monthlySavings.map((m) => m.amount), 1);

  // Semi-circular gauge math (180 deg arc)
  const radius = 64;
  const circumference = Math.PI * radius;
  const ratio = Math.min(1, Math.max(0, profile.mannerScore / 5));
  const strokeDashoffset = circumference * (1 - ratio);

  return (
    <div className="relative flex-1 flex flex-col bg-[#F8F9FB] overflow-hidden">
      {/* Header */}
      <header className="shrink-0 bg-white px-5 h-12 flex items-center justify-between border-b border-slate-100">
        <h1 className="text-[17px] font-extrabold text-[#111827] tracking-tight">마이페이지</h1>
        <button
          type="button"
          aria-label="설정"
          onClick={() => setActiveSheet('settings')}
          className="w-9 h-9 -mr-1.5 rounded-full flex items-center justify-center text-[#111827] hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <Settings className="w-5 h-5" />
        </button>
      </header>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3.5 pb-6 space-y-3">
        {/* Profile Identity Card */}
        <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 space-y-3">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#EEF2FF] to-[#E0E7FF] border border-[#C7D2FE] flex items-center justify-center text-[17px] font-extrabold text-[#4F46E5] shrink-0">
              용현
            </div>
            <div className="min-w-0 space-y-1">
              <h2 className="text-[17px] font-extrabold text-[#111827]">{profile.nickname}</h2>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-[11px] font-bold">
                {profile.schoolDept} · {profile.verifiedText}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {profile.preferredStyles.map((style) => (
              <span
                key={style}
                className="px-2.5 py-1 rounded-full bg-[#F3F4F6] text-[#4B5563] text-[11.5px] font-semibold"
              >
                #{style}
              </span>
            ))}
          </div>
        </section>

        {/* Cumulative Savings & Monthly Bar Chart */}
        <section className="rounded-2xl bg-[#FFF6F3] border border-[#FFE4DB] p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[12px] font-bold text-[#EA4C23]">내가 아낀 누적 배달비</p>
              <p className="text-[28px] font-extrabold text-[#C83214] tracking-tight tabular-nums leading-tight mt-0.5">
                {profile.totalSavedKrw.toLocaleString('ko-KR')}원
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-white shadow-xs flex items-center justify-center text-[#EA4C23] shrink-0">
              <PiggyBank className="w-5 h-5" />
            </div>
          </div>

          <p className="text-[12px] font-semibold text-[#C83214] tabular-nums">
            총 {profile.totalPartiesCount}회 공강 한끼 참여 · 인하공전 학식 약{' '}
            {profile.cafeteriaMealsEquivalent}끼 절약!
          </p>

          <div className="rounded-xl bg-white p-3.5 pt-4">
            <div className="grid grid-cols-4 gap-3 items-end h-24">
              {profile.monthlySavings.map((item) => {
                const heightPct = Math.round((item.amount / maxMonthlyAmount) * 100);
                const isSelected = selectedMonth === item.month;
                return (
                  <button
                    key={item.month}
                    type="button"
                    onClick={() => setSelectedMonth(item.month)}
                    className="h-full flex flex-col items-center justify-end gap-1.5 cursor-pointer group"
                  >
                    <span
                      className={`text-[10px] font-bold tabular-nums transition-opacity ${
                        isSelected ? 'text-[#EA4C23] opacity-100' : 'text-slate-400 opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      {(item.amount / 1000).toFixed(1)}천
                    </span>
                    <div
                      className={`w-7 rounded-t-lg transition-all ${
                        isSelected ? 'ring-2 ring-[#F95B33]/30' : ''
                      }`}
                      style={{
                        height: `${Math.max(24, heightPct * 0.65)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                    <span
                      className={`text-[11px] tabular-nums ${
                        isSelected ? 'font-bold text-[#111827]' : 'font-medium text-[#6B7280]'
                      }`}
                    >
                      {item.month}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Manner Table Trust Gauge */}
        <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[14.5px] font-bold text-[#111827]">매너식탁 신뢰도</h3>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-[11px] font-bold tabular-nums">
              {profile.mannerGrade}
            </span>
          </div>

          <div className="flex flex-col items-center pt-1 pb-1">
            <div className="relative w-40 h-24 flex items-end justify-center">
              <svg width="160" height="88" viewBox="0 0 160 88" aria-hidden="true">
                <path
                  d="M 16 78 A 64 64 0 0 1 144 78"
                  fill="none"
                  stroke="#E5E7EB"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  d="M 16 78 A 64 64 0 0 1 144 78"
                  fill="none"
                  stroke="#4F46E5"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="absolute bottom-1 text-center">
                <span className="text-[19px] font-extrabold text-[#111827] tabular-nums">
                  {profile.mannerScore.toFixed(1)} / 5.0
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-slate-100 border-t border-slate-100 pt-3 text-center">
            <div>
              <p className="text-[11px] text-[#6B7280]">시간 준수율</p>
              <p className="text-[15px] font-extrabold text-[#4F46E5] mt-0.5 tabular-nums">
                {profile.punctualityRate}%
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#6B7280]">노쇼</p>
              <p className="text-[15px] font-extrabold text-[#059669] mt-0.5 tabular-nums">
                {profile.noShowCount}회
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#6B7280]">평균 정산</p>
              <p className="text-[15px] font-extrabold text-[#111827] mt-0.5 tabular-nums">
                {profile.avgSettlementMinutes}분
              </p>
            </div>
          </div>
        </section>

        {/* Praise Tags */}
        <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 space-y-2.5">
          <h3 className="text-[14.5px] font-bold text-[#111827]">함께 먹은 학우들의 칭찬 태그</h3>
          <div className="flex flex-wrap gap-2">
            {profile.praiseTags.map((tag) => {
              const cls =
                tag.tone === 'indigo'
                  ? 'bg-[#EEF2FF] text-[#4F46E5]'
                  : tag.tone === 'emerald'
                    ? 'bg-[#ECFDF5] text-[#059669]'
                    : 'bg-[#F3F4F6] text-[#4B5563]';
              return (
                <span
                  key={tag.label}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-bold tabular-nums ${cls}`}
                >
                  {tag.label} · {tag.count}
                </span>
              );
            })}
          </div>
        </section>

        {/* Menu List */}
        <section className="rounded-2xl bg-white border border-slate-100 shadow-sm divide-y divide-slate-100 overflow-hidden">
          <button
            type="button"
            onClick={() => setActiveSheet('history')}
            className="w-full px-4 py-3.5 flex items-center justify-between text-[13.5px] font-semibold text-[#111827] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <span>내 모임 및 정산 내역</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
          <button
            type="button"
            onClick={() => setActiveSheet('email')}
            className="w-full px-4 py-3.5 flex items-center justify-between text-[13.5px] font-semibold text-[#111827] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <span>웹메일 재인증 관리</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
          <button
            type="button"
            onClick={() => setActiveSheet('safety')}
            className="w-full px-4 py-3.5 flex items-center justify-between text-[13.5px] font-semibold text-[#111827] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <span>캠퍼스 안전 수칙</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
        </section>
      </div>

      {/* Bottom Sheets for Menu Items & Settings */}
      {activeSheet && (
        <div className="absolute inset-0 z-40 bg-black/45 backdrop-blur-[2px] flex items-end justify-center">
          <div className="w-full rounded-t-3xl bg-white p-5 space-y-4 shadow-2xl max-h-[75%] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-[#111827]">
                {activeSheet === 'history' && '내 모임 및 정산 내역'}
                {activeSheet === 'email' && '웹메일 재인증 관리'}
                {activeSheet === 'safety' && '캠퍼스 안전 수칙'}
                {activeSheet === 'settings' && '계정 및 앱 설정'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveSheet(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeSheet === 'history' && (
              <div className="space-y-2.5">
                {PAST_SETTLEMENT_HISTORY.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-[#F8F9FB] border border-slate-100 p-3 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-[13px] font-bold text-[#111827]">{item.title}</p>
                      <p className="text-[11.5px] text-[#6B7280] mt-0.5">{item.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[13px] font-bold text-[#111827] tabular-nums">
                        {item.amount.toLocaleString('ko-KR')}원
                      </p>
                      <p className="text-[11px] font-semibold text-[#EA4C23] tabular-nums">
                        -{item.saved.toLocaleString('ko-KR')}원 절약
                      </p>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setActiveSheet(null);
                    onOpenMyParties();
                  }}
                  className="w-full h-11 rounded-xl bg-[#4F46E5] text-white text-[13px] font-bold cursor-pointer"
                >
                  참여 중인 내 모임 탭으로 이동
                </button>
              </div>
            )}

            {activeSheet === 'email' && (
              <div className="space-y-3">
                <div className="rounded-2xl bg-[#ECFDF5] p-3.5 flex items-start gap-2.5 text-[#059669]">
                  <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[13px] font-bold">인하공전 재학생 인증 완료</p>
                    <p className="text-[12px] mt-0.5 tabular-nums">{profile.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSheet(null);
                    onReverifyEmail();
                  }}
                  className="w-full h-11 rounded-xl bg-[#4F46E5] text-white text-[13px] font-bold cursor-pointer"
                >
                  다른 @itc.ac.kr 계정으로 재인증하기
                </button>
              </div>
            )}

            {activeSheet === 'safety' && (
              <div className="space-y-2.5 text-[12.5px] text-[#374151] leading-relaxed">
                <div className="p-3 rounded-xl bg-[#F8F9FB]">
                  <p className="font-bold text-[#111827]">1. 지정된 캠퍼스 안전 집결지 이용</p>
                  <p className="mt-0.5 text-[#6B7280]">
                    7호관 앞 1층 벤치, 학생회관 로비, 기숙사 로비, 정문 CU 앞 등 유동인구와 CCTV가 확보된 구역에서 픽업·집결하세요.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#F8F9FB]">
                  <p className="font-bold text-[#111827]">2. 앱 내 1/N 자동 정산 및 재학생 인증</p>
                  <p className="mt-0.5 text-[#6B7280]">
                    모든 참여자는 @itc.ac.kr 웹메일 인증을 거친 학우이며, 노쇼 및 정산 지연 시 매너식탁 점수가 즉시 반영됩니다.
                  </p>
                </div>
              </div>
            )}

            {activeSheet === 'settings' && (
              <div className="space-y-2.5">
                <div className="p-3.5 rounded-xl bg-[#F8F9FB] flex items-center justify-between text-[13px]">
                  <span className="font-medium text-[#4B5563]">로그인된 계정</span>
                  <span className="font-bold text-[#111827] tabular-nums">{profile.email}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSheet(null);
                    onLogout();
                  }}
                  className="w-full h-11 rounded-xl bg-[#FFF0EC] text-[#EA4C23] text-[13.5px] font-bold cursor-pointer"
                >
                  온보딩 화면으로 돌아가기 (로그아웃)
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
