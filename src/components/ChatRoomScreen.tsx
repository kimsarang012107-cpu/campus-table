import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  MapPin,
  MoreVertical,
  Plus,
  Send,
  Vote,
  Wallet,
  X,
} from 'lucide-react';
import type { ChatRoomState } from '../data/mockData';

interface ChatRoomScreenProps {
  room: ChatRoomState;
  onBack: () => void;
  onOpenWalkRoute: () => void;
  onSendMessage: (text: string) => void;
  onSelectPollOption: (optionId: string) => void;
  onConfirmVote: () => void;
  onCompletePayment: (method: '토스' | '카카오페이') => void;
}

export function ChatRoomScreen({
  room,
  onBack,
  onOpenWalkRoute,
  onSendMessage,
  onSelectPollOption,
  onConfirmVote,
  onCompletePayment,
}: ChatRoomScreenProps) {
  const [draft, setDraft] = useState('');
  const [paymentModalMethod, setPaymentModalMethod] = useState<'토스' | '카카오페이' | null>(null);
  const [showRoomMenu, setShowRoomMenu] = useState(false);

  const totalVotes = room.pollOptions.reduce((sum, opt) => sum + opt.votes, 0);
  const mySettlementAmount = room.myMenuPrice + room.myDeliverySplit;

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setDraft('');
  };

  return (
    <div className="relative flex-1 flex flex-col bg-[#F5F6FA] overflow-hidden">
      {/* Header */}
      <header className="shrink-0 bg-white px-4 h-12 flex items-center justify-between border-b border-slate-100 relative z-20">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로 가기"
          className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-[#111827] hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h1 className="text-[15.5px] font-bold text-[#111827] truncate max-w-[240px]">
          {room.roomTitle}
        </h1>

        <button
          type="button"
          aria-label="채팅방 옵션"
          onClick={() => setShowRoomMenu((prev) => !prev)}
          className="w-9 h-9 -mr-1.5 rounded-full flex items-center justify-center text-[#111827] hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <MoreVertical className="w-5 h-5" />
        </button>

        {showRoomMenu && (
          <div className="absolute right-4 top-12 w-44 rounded-2xl bg-white border border-slate-200 shadow-xl p-1.5 z-30 text-[12.5px]">
            <button
              type="button"
              onClick={() => {
                setShowRoomMenu(false);
                onOpenWalkRoute();
              }}
              className="w-full text-left px-3 py-2 rounded-xl font-medium text-[#111827] hover:bg-slate-50 cursor-pointer"
            >
              집결지 도보 지도 보기
            </button>
            <button
              type="button"
              onClick={() => setShowRoomMenu(false)}
              className="w-full text-left px-3 py-2 rounded-xl font-medium text-[#6B7280] hover:bg-slate-50 cursor-pointer"
            >
              정산 영수증 확인
            </button>
          </div>
        )}
      </header>

      {/* Meetup Sub-header */}
      <div className="shrink-0 bg-[#F4F5FF] border-b border-[#E3E6FF] px-4 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <MapPin className="w-3.5 h-3.5 text-[#4F46E5] shrink-0" />
          <span className="text-[12px] font-semibold text-[#312E81] truncate">
            {room.meetSummary}
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenWalkRoute}
          className="shrink-0 px-3 py-1 rounded-full bg-white border border-[#4F46E5] text-[#4F46E5] text-[11px] font-bold hover:bg-[#EEF2FF] transition-colors cursor-pointer"
        >
          도보 길찾기
        </button>
      </div>

      {/* Scrollable Chat + Poll + 1/N Settlement */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-3.5 space-y-3.5">
        {/* Chat Messages */}
        <div className="space-y-3">
          {room.messages.map((msg) =>
            msg.isMe ? (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[78%] space-y-1 flex flex-col items-end">
                  <div className="rounded-2xl rounded-tr-sm bg-[#4F46E5] text-white px-3.5 py-2.5 text-[13px] leading-relaxed shadow-xs">
                    {msg.text}
                  </div>
                  <span className="text-[10.5px] text-slate-400 tabular-nums">{msg.timestamp}</span>
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[11px] font-bold text-[#4F46E5] shrink-0">
                  방장
                </div>
                <div className="max-w-[74%] space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[12px] font-bold text-[#111827]">{msg.senderName}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-[10px] font-bold">
                      {msg.senderRole}
                    </span>
                  </div>
                  <div className="rounded-2xl rounded-tl-sm bg-white border border-slate-100 px-3.5 py-2.5 text-[13px] text-[#111827] leading-relaxed shadow-xs">
                    {msg.text}
                  </div>
                </div>
              </div>
            ),
          )}
        </div>

        {/* Store / Menu Vote Card */}
        <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Vote className="w-4 h-4 text-[#4F46E5]" />
              <h2 className="text-[14px] font-bold text-[#111827]">{room.pollQuestion}</h2>
            </div>
            <span className="text-[11.5px] font-semibold text-[#4F46E5] tabular-nums">
              {totalVotes}/4명 투표 완료
            </span>
          </div>

          <div className="space-y-2">
            {room.pollOptions.map((option) => {
              const pct = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
              const isSelected = room.votedOptionId === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onSelectPollOption(option.id)}
                  className={`relative w-full h-11 rounded-xl overflow-hidden px-3 flex items-center justify-between transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[1.6px] border-[#4F46E5] bg-white'
                      : 'border border-slate-200 bg-[#F8F9FB]'
                  }`}
                >
                  <div
                    className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                      isSelected ? 'bg-[#EEF2FF]' : 'bg-slate-200/55'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                  <div className="relative z-10 flex items-center gap-2 min-w-0">
                    {isSelected && (
                      <span className="w-4 h-4 rounded-full bg-[#4F46E5] text-white flex items-center justify-center shrink-0">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                    <span
                      className={`text-[12.5px] truncate ${
                        isSelected ? 'font-bold text-[#111827]' : 'font-medium text-[#4B5563]'
                      }`}
                    >
                      {option.label}
                    </span>
                  </div>
                  <span
                    className={`relative z-10 text-[12px] font-bold tabular-nums shrink-0 ${
                      isSelected ? 'text-[#4F46E5]' : 'text-[#6B7280]'
                    }`}
                  >
                    {option.votes}표 ({pct}%)
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onConfirmVote}
            className="w-full h-10 rounded-xl bg-[#F3F4F6] hover:bg-slate-200/80 text-[13px] font-bold text-[#374151] transition-colors cursor-pointer"
          >
            {room.voteConfirmed ? '투표 완료' : '선택한 가게로 투표하기'}
          </button>
        </section>

        {/* 1/N Auto Settlement Card */}
        <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14.5px] font-bold text-[#111827]">1/N 자동 정산 내역</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0EC] text-[#EA4C23] text-[11px] font-bold tabular-nums">
              인당 {room.savedPerPerson.toLocaleString('ko-KR')}원 절약!
            </span>
          </div>

          <div className="flex items-center justify-between text-[12px] text-[#6B7280]">
            <span>총 음식값 + 배달비 - 쿠폰</span>
            <span className="font-semibold text-[#111827] tabular-nums">
              {room.totalFoodPrice.toLocaleString('ko-KR')} +{' '}
              {room.deliveryFee.toLocaleString('ko-KR')} -{' '}
              {room.couponDiscount.toLocaleString('ko-KR')}원
            </span>
          </div>

          <div className="rounded-xl bg-[#F4F5FF] p-3.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#4F46E5]">내 정산 금액</span>
              <span className="text-[19px] font-extrabold text-[#4F46E5] tabular-nums">
                {mySettlementAmount.toLocaleString('ko-KR')}원
              </span>
            </div>
            <p className="text-[11.5px] font-medium text-[#6366F1] tabular-nums">
              내 메뉴 {room.myMenuPrice.toLocaleString('ko-KR')}원 + 배달비 N빵{' '}
              {room.myDeliverySplit.toLocaleString('ko-KR')}원
            </p>
          </div>

          {/* Member Payment Status Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {room.members.map((member) => {
              const badgeStyle =
                member.status === 'host_confirmed'
                  ? 'bg-[#EEF2FF] text-[#4F46E5]'
                  : member.status === 'paid'
                    ? 'bg-[#ECFDF5] text-[#059669]'
                    : 'bg-[#FFF0EC] text-[#EA4C23]';
              return (
                <span
                  key={member.name}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${badgeStyle}`}
                >
                  {member.statusLabel}
                </span>
              );
            })}
          </div>
        </section>

        {/* Remittance Card */}
        <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 space-y-3">
          <div className="flex items-center gap-2 text-[13px] font-bold text-[#111827]">
            <Wallet className="w-4 h-4 text-[#4F46E5] shrink-0" />
            <span className="tabular-nums">
              방장(컴퓨터정보과 23)에게 {mySettlementAmount.toLocaleString('ko-KR')}원 송금하기
            </span>
          </div>

          {room.myPaid ? (
            <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] py-3 px-4 flex items-center justify-center gap-2 text-[#059669] text-[13px] font-bold">
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>정산 송금이 완료되었어요!</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPaymentModalMethod('토스')}
                className="h-11 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-bold shadow-xs transition-colors cursor-pointer"
              >
                토스로 바로 송금
              </button>
              <button
                type="button"
                onClick={() => setPaymentModalMethod('카카오페이')}
                className="h-11 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-[#111827] text-[13px] font-bold transition-colors cursor-pointer"
              >
                카카오페이 송금
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Chat Message Input Bar */}
      <div className="shrink-0 bg-white border-t border-slate-100 px-3 py-2 flex items-center gap-2">
        <button
          type="button"
          aria-label="빠른 메뉴 추가"
          onClick={() => onSendMessage('저도 픽업 시간 맞춰 7호관 앞에 있을게요!')}
          className="w-9 h-9 rounded-full bg-[#F3F4F6] hover:bg-slate-200 flex items-center justify-center text-[#4B5563] shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend();
          }}
          placeholder="메시지를 입력하세요..."
          className="flex-1 h-9 px-3.5 rounded-full bg-[#F3F4F6] text-[13px] text-[#111827] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30"
        />
        <button
          type="button"
          aria-label="메시지 전송"
          onClick={handleSend}
          className="w-9 h-9 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] text-white flex items-center justify-center shrink-0 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

      {/* Payment Confirmation Modal */}
      {paymentModalMethod && (
        <div className="absolute inset-0 z-40 bg-black/45 backdrop-blur-[2px] flex items-end justify-center p-3">
          <div className="w-full rounded-3xl bg-white p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-[#111827]">
                {paymentModalMethod} 1/N 정산 송금
              </h3>
              <button
                type="button"
                onClick={() => setPaymentModalMethod(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-2xl bg-[#F8F9FB] p-4 space-y-1">
              <p className="text-[12px] text-[#6B7280]">받는 사람: 방장 (컴퓨터정보과 23)</p>
              <p className="text-[22px] font-extrabold text-[#4F46E5] tabular-nums">
                {mySettlementAmount.toLocaleString('ko-KR')}원
              </p>
              <p className="text-[11.5px] text-[#059669] font-semibold">
                혼자 시킬 때보다 {room.savedPerPerson.toLocaleString('ko-KR')}원 절약한 금액이에요
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onCompletePayment(paymentModalMethod);
                setPaymentModalMethod(null);
              }}
              className="w-full h-12 rounded-2xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[14.5px] font-bold cursor-pointer"
            >
              {mySettlementAmount.toLocaleString('ko-KR')}원 바로 송금 완료하기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
