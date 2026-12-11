import { useState } from 'react';
import { Check, Lock, Mail, Utensils } from 'lucide-react';
import { normalizeItcEmail, sendCampusOtp, verifyCampusOtp } from '../lib/supabase';

interface OnboardingScreenProps {
  initialStyles: string[];
  onCompleteAuth: (email: string, selectedStyles: string[]) => void;
  onSkipDemo: (selectedStyles: string[]) => void;
}

const STYLE_OPTIONS = [
  {
    id: '조용히 밥만',
    title: '조용히 밥만',
    badge: '인하공전 학우 62% 선택',
    description: '말없이 편하게 각자 식사해요',
  },
  {
    id: '수다 환영',
    title: '수다 환영',
    badge: null,
    description: '공강 시간 가볍게 캠퍼스 일상 토크',
  },
  {
    id: '배달 1/N 전용',
    title: '배달 1/N 전용',
    badge: '28% 선택',
    description: '픽업만 하고 각자 식사해요',
  },
];

export function OnboardingScreen({
  initialStyles,
  onCompleteAuth,
  onSkipDemo,
}: OnboardingScreenProps) {
  const [selectedStyles, setSelectedStyles] = useState<string[]>(initialStyles);
  const [emailInput, setEmailInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [sentEmail, setSentEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'info' | 'error' | 'success';
    text: string;
  } | null>(null);

  const toggleStyle = (styleId: string) => {
    setSelectedStyles((prev) => {
      if (prev.includes(styleId)) {
        if (prev.length === 1) return prev; // Keep at least 1 selected
        return prev.filter((item) => item !== styleId);
      }
      return [...prev, styleId];
    });
  };

  const handleSendOtp = async () => {
    setIsSending(true);
    setStatusMessage(null);
    const result = await sendCampusOtp(emailInput);
    setIsSending(false);
    if (!result.ok) {
      setStatusMessage({ type: 'error', text: result.message });
      return;
    }
    setSentEmail(result.email);
    setOtpSent(true);
    setStatusMessage({ type: 'info', text: result.message });
  };

  const runVerifyOtp = async (tokenValue: string) => {
    const targetEmail = sentEmail || normalizeItcEmail(emailInput);
    if (!targetEmail) {
      setStatusMessage({
        type: 'error',
        text: '먼저 학번 또는 웹메일 아이디를 입력하고 인증번호를 받아 주세요.',
      });
      return;
    }
    setIsVerifying(true);
    const result = await verifyCampusOtp(targetEmail, tokenValue);
    setIsVerifying(false);
    if (!result.ok) {
      setStatusMessage({ type: 'error', text: result.message });
      return;
    }
    setStatusMessage({ type: 'success', text: result.message });
    setTimeout(() => {
      onCompleteAuth(targetEmail, selectedStyles);
    }, 250);
  };

  const handleOtpChange = (val: string) => {
    const digitsOnly = val.replace(/\D/g, '').slice(0, 6);
    setOtpInput(digitsOnly);
    if (digitsOnly.length === 6) {
      void runVerifyOtp(digitsOnly);
    }
  };

  const handlePrimaryButton = async () => {
    if (otpInput.length === 6) {
      await runVerifyOtp(otpInput);
      return;
    }
    if (!otpSent) {
      await handleSendOtp();
      return;
    }
    setStatusMessage({
      type: 'error',
      text: '이메일로 전송된 인증번호 6자리 숫자를 입력해 주세요.',
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-white overflow-hidden">
      {/* Top Bar */}
      <header className="shrink-0 px-5 pt-2 pb-3 flex items-center justify-between bg-white">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#4F46E5] flex items-center justify-center shadow-sm">
            <Utensils className="w-4 h-4 text-white" strokeWidth={2.3} />
          </div>
          <span className="text-[17px] font-bold tracking-tight text-[#111827] whitespace-nowrap">
            공강 한끼
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-[11px] font-bold tabular-nums">
            1 / 2
          </span>
          <button
            type="button"
            onClick={() => onSkipDemo(selectedStyles)}
            className="px-2.5 py-1 rounded-full text-[11.5px] font-semibold text-[#6B7280] hover:text-[#111827] hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            건너뛰기
          </button>
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-28 space-y-5">
        {/* Hero Social Proof Card */}
        <section className="rounded-2xl bg-[#F3F4FF] border border-[#E4E7FF] p-4 flex items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11.5px] font-bold text-[#4F46E5]">
              인하공전 · 용현동 자취촌
            </p>
            <h1 className="text-[16px] font-bold leading-snug text-[#111827] tracking-tight">
              이번 주 학우 <span className="text-[#4F46E5] tabular-nums">348명</span>이 배달비
              <br />
              <span className="text-[#4F46E5] font-extrabold tabular-nums">1,392,000원</span>을 아꼈어요
            </h1>
          </div>

          <div className="shrink-0 w-16 h-16 rounded-2xl bg-white shadow-sm border border-[#E6E8FF] flex flex-col items-center justify-center">
            <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <circle cx="18" cy="18" r="15" fill="#EEF2FF" />
              <path
                d="M10 19H26C25.5 23.2 22.2 26 18 26C13.8 26 10.5 23.2 10 19Z"
                fill="#4F46E5"
              />
              <path
                d="M13 15C13 13.5 14 12.5 14 11M18 14.5C18 12.8 19 11.8 19 10M23 15C23 13.5 24 12.5 24 11"
                stroke="#F95B33"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </section>

        {/* Meal Style Section */}
        <section className="space-y-2.5">
          <div>
            <h2 className="text-[17px] font-bold text-[#111827] tracking-tight">
              어떤 식사 스타일을 선호하나요?
            </h2>
            <p className="text-[12.5px] text-[#6B7280] mt-0.5">
              중복 선택 가능 · 나와 딱 맞는 학우와 매칭해 드려요
            </p>
          </div>

          <div className="space-y-2.5 pt-0.5">
            {STYLE_OPTIONS.map((option) => {
              const isSelected = selectedStyles.includes(option.id);
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => toggleStyle(option.id)}
                  className={`w-full text-left rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[1.8px] border-[#4F46E5] shadow-[0_2px_10px_rgba(79,70,229,0.08)]'
                      : 'bg-white border border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[15px] font-bold text-[#111827]">
                        {option.title}
                      </span>
                      {option.badge && (
                        <span className="px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-[10.5px] font-semibold">
                          {option.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[12.5px] text-[#6B7280]">{option.description}</p>
                  </div>

                  <div
                    className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                      isSelected
                        ? 'bg-[#4F46E5] text-white'
                        : 'border-[1.8px] border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Campus Webmail Verification Card */}
        <section className="rounded-2xl bg-white border border-slate-200/90 shadow-sm p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[14.5px] font-bold text-[#111827]">
              재학생 웹메일 인증
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-[11px] font-bold">
              @itc.ac.kr
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2 bg-[#F8F9FB] border border-slate-200 rounded-xl px-3 h-11 focus-within:border-[#4F46E5] focus-within:bg-white transition-colors">
              <Mail className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="학번 또는 아이디@itc.ac.kr"
                aria-label="인하공전 웹메일 아이디 또는 학번"
                className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            <button
              type="button"
              disabled={isSending}
              onClick={handleSendOtp}
              className="shrink-0 h-11 px-3.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-60 text-white text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {isSending ? '발송 중...' : otpSent ? '재발송' : '인증번호 받기'}
            </button>
          </div>

          <div>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otpInput}
              onChange={(e) => handleOtpChange(e.target.value)}
              placeholder="인증번호 6자리 입력"
              aria-label="인증번호 6자리 입력"
              className="w-full h-11 px-3.5 rounded-xl bg-[#F8F9FB] border border-slate-200 text-[13.5px] text-[#111827] placeholder:text-slate-400 tracking-wider tabular-nums focus:outline-none focus:border-[#4F46E5] focus:bg-white transition-colors"
            />
          </div>

          {statusMessage && (
            <p
              className={`text-[11.5px] leading-relaxed px-3 py-2 rounded-xl font-medium ${
                statusMessage.type === 'error'
                  ? 'bg-[#FFF0EC] text-[#EA4C23]'
                  : statusMessage.type === 'success'
                    ? 'bg-[#ECFDF5] text-[#059669]'
                    : 'bg-[#EEF2FF] text-[#4F46E5]'
              }`}
            >
              {statusMessage.text}
            </p>
          )}

          <div className="rounded-xl bg-[#ECFDF5] px-3 py-2.5 flex items-start gap-2 text-[#059669]">
            <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <p className="text-[11.5px] font-medium leading-relaxed">
              인증 후 이메일은 즉시 암호화되며 실명과 학번은 비공개 처리됩니다.
            </p>
          </div>
        </section>
      </div>

      {/* Bottom Sticky CTA */}
      <div className="shrink-0 bg-white border-t border-slate-100 px-5 pt-3 pb-3">
        <button
          type="button"
          disabled={isVerifying || isSending}
          onClick={handlePrimaryButton}
          className="w-full h-[50px] rounded-2xl bg-[#4F46E5] hover:bg-[#4338CA] active:scale-[0.99] disabled:opacity-60 text-white text-[14.5px] font-bold shadow-md shadow-[#4F46E5]/20 transition-all cursor-pointer"
        >
          {isVerifying
            ? '재학생 인증 확인 중...'
            : '인하공전 인증하고 공강 한끼 시작하기'}
        </button>
        <div className="mt-2.5 flex justify-center">
          <div className="w-28 h-1 rounded-full bg-slate-300/90" />
        </div>
      </div>
    </div>
  );
}
