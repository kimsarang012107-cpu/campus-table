import type { MealParty } from '../lib/supabase';

export interface CampusZoneMeta {
  id: string;
  label: string;
  spotTitle: string;
  walkMinutes: number;
  safetyNote: string;
  mapX: number; // % coordinate on campus map
  mapY: number; // % coordinate on campus map
}

export const CAMPUS_ZONES: CampusZoneMeta[] = [
  {
    id: '7호관 앞',
    label: '7호관 앞',
    spotTitle: '인하공전 7호관 앞 1층 벤치',
    walkMinutes: 2,
    safetyNote: '캠퍼스 안전 집결지 · 유동인구 많음 · CCTV 구역',
    mapX: 64,
    mapY: 42,
  },
  {
    id: '학생회관 로비',
    label: '학생회관 로비',
    spotTitle: '인하공전 학생회관 1층 로비 앞',
    walkMinutes: 3,
    safetyNote: '캠퍼스 안전 집결지 · 학생회관 안내실 인접 · CCTV 구역',
    mapX: 28,
    mapY: 36,
  },
  {
    id: '기숙사 로비',
    label: '기숙사 로비',
    spotTitle: '인하대 제2생활관(기숙사) 정문 로비',
    walkMinutes: 5,
    safetyNote: '캠퍼스 안전 집결지 · 경비실 24시간 상주 · CCTV 구역',
    mapX: 78,
    mapY: 72,
  },
  {
    id: '정문 CU 앞',
    label: '정문 CU 앞',
    spotTitle: '인하공전 정문 CU 편의점 앞',
    walkMinutes: 4,
    safetyNote: '캠퍼스 안전 집결지 · 밝은 대로변 · CCTV 구역',
    mapX: 35,
    mapY: 78,
  },
  {
    id: '용현동 자취촌 입구',
    label: '용현동 자취촌 입구',
    spotTitle: '용현동 자취촌 인하후문 사거리 앞',
    walkMinutes: 6,
    safetyNote: '안심 귀가 골목 · 가로등 및 방범 CCTV 설치 구역',
    mapX: 52,
    mapY: 84,
  },
];

export const INITIAL_MEAL_PARTIES: MealParty[] = [
  {
    id: 'party-maratang-1',
    title: '용현동 탕화쿵푸 마라탕 최소주문 1/N 같이 시켜요',
    meeting_type: '배달 1/N',
    price_per_person_krw: 11500,
    saved_delivery_fee_krw: 3000,
    category: '중식/마라',
    host_name: '용현동마라러버',
    host_department: '컴퓨터정보과 23',
    host_manner_score: 4.9,
    campus_zone: '7호관 앞',
    meet_time: '08:15 마감',
    current_members: 3,
    max_members: 4,
    urgency_badge: '1자리 남음 · 08:15 마감',
    image_url: null,
    created_at: '2026-12-11T03:10:00Z',
    tags: ['#조용히 밥만', '#배달 1/N 전용'],
    host_party_count: 14,
    walk_minutes: 2,
    spot_detail: '인하공전 7호관 앞 1층 벤치',
  },
  {
    id: 'party-kimchi-2',
    title: '후문 김치찌개 2인분 이상 같이 드실 분!',
    meeting_type: '같이 먹기',
    price_per_person_krw: 9000,
    saved_delivery_fee_krw: 0,
    category: '한식',
    host_name: '김치찌개장인',
    host_department: '항공운항과 24',
    host_manner_score: 4.8,
    campus_zone: '정문 CU 앞',
    meet_time: '12:10 출발',
    current_members: 2,
    max_members: 4,
    urgency_badge: '2자리 남음 · 12:10 출발',
    image_url: null,
    created_at: '2026-12-11T03:05:00Z',
    tags: ['#수다 환영'],
    host_party_count: 7,
    walk_minutes: 4,
    spot_detail: '인하공전 정문 CU 편의점 앞',
  },
  {
    id: 'party-yeopgi-3',
    title: '인하대 기숙사 앞 엽기떡볶이 착한맛 N빵',
    meeting_type: '배달 1/N',
    price_per_person_krw: 7500,
    saved_delivery_fee_krw: 2500,
    category: '분식',
    host_name: '공강떡볶이',
    host_department: '기계공학과 22',
    host_manner_score: 4.9,
    campus_zone: '기숙사 로비',
    meet_time: '지금 바로',
    current_members: 2,
    max_members: 3,
    urgency_badge: '지금 바로',
    image_url: null,
    created_at: '2026-12-11T03:00:00Z',
    tags: ['#배달 1/N 전용'],
    host_party_count: 9,
    walk_minutes: 5,
    spot_detail: '인하대 제2생활관(기숙사) 정문 로비',
  },
  {
    id: 'party-kyochon-4',
    title: '교촌 허니콤보+웨지감자 세트 학생회관 배달 N빵',
    meeting_type: '배달 1/N',
    price_per_person_krw: 10500,
    saved_delivery_fee_krw: 3000,
    category: '치킨/피자',
    host_name: '자취방치킨요정',
    host_department: '산업경영과 23',
    host_manner_score: 5.0,
    campus_zone: '학생회관 로비',
    meet_time: '13:00 공강',
    current_members: 1,
    max_members: 3,
    urgency_badge: '2자리 남음 · 13:00 공강',
    image_url: null,
    created_at: '2026-12-11T02:45:00Z',
    tags: ['#조용히 밥만', '#배달 1/N 전용'],
    host_party_count: 11,
    walk_minutes: 3,
    spot_detail: '인하공전 학생회관 1층 로비 앞',
  },
];

export interface ChatMessage {
  id: string;
  senderName: string;
  senderRole: string;
  isMe: boolean;
  text: string;
  timestamp: string;
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface SettlementMember {
  name: string;
  status: 'host_confirmed' | 'paid' | 'pending';
  statusLabel: string;
}

export interface ChatRoomState {
  partyId: string;
  roomTitle: string;
  meetSummary: string;
  totalFoodPrice: number;
  deliveryFee: number;
  couponDiscount: number;
  myMenuPrice: number;
  myDeliverySplit: number;
  savedPerPerson: number;
  messages: ChatMessage[];
  pollQuestion: string;
  pollOptions: PollOption[];
  votedOptionId: string | null;
  voteConfirmed: boolean;
  members: SettlementMember[];
  myPaid: boolean;
}

export const DEFAULT_CHAT_ROOM: ChatRoomState = {
  partyId: 'party-maratang-1',
  roomTitle: '7호관 앞 마라탕 1/N (4명)',
  meetSummary: '오늘 12:20 · 인하공전 7호관 앞 (도보 2분)',
  totalFoodPrice: 44000,
  deliveryFee: 4000,
  couponDiscount: 2000,
  myMenuPrice: 11000,
  myDeliverySplit: 500,
  savedPerPerson: 3500,
  messages: [
    {
      id: 'msg-1',
      senderName: '방장',
      senderRole: '컴퓨터정보과 23',
      isMe: false,
      text: '다들 공강 시간 맞춰서 바로 시킬까요? 메뉴 투표 올려뒀어요!',
      timestamp: '12:04',
    },
  ],
  pollQuestion: '어디서 주문할까요?',
  pollOptions: [
    { id: 'opt-1', label: '탕화쿵푸 마라탕 용현점', votes: 2 },
    { id: 'opt-2', label: '라화쿵부 인하대후문점', votes: 1 },
  ],
  votedOptionId: 'opt-1',
  voteConfirmed: true,
  members: [
    { name: '방장 확인', status: 'host_confirmed', statusLabel: '방장 확인' },
    { name: '김*훈', status: 'paid', statusLabel: '김*훈 완료' },
    { name: '이*연', status: 'paid', statusLabel: '이*연 완료' },
    { name: '나', status: 'pending', statusLabel: '나 입금대기' },
  ],
  myPaid: false,
};

export interface UserProfileData {
  nickname: string;
  email: string;
  schoolDept: string;
  verifiedText: string;
  preferredStyles: string[];
  totalSavedKrw: number;
  totalPartiesCount: number;
  cafeteriaMealsEquivalent: number;
  monthlySavings: { month: string; amount: number; color: string }[];
  mannerScore: number;
  mannerGrade: string;
  punctualityRate: number;
  noShowCount: number;
  avgSettlementMinutes: number;
  praiseTags: { label: string; count: number; tone: 'indigo' | 'emerald' | 'neutral' }[];
}

export const DEFAULT_USER_PROFILE: UserProfileData = {
  nickname: '용현동프로자취러',
  email: '202627037@itc.ac.kr',
  schoolDept: '인하공전 컴퓨터정보과 23학번',
  verifiedText: '@itc.ac.kr 인증',
  preferredStyles: ['조용히 밥만', '배달 1/N 전용'],
  totalSavedKrw: 68500,
  totalPartiesCount: 23,
  cafeteriaMealsEquivalent: 13,
  monthlySavings: [
    { month: '9월', amount: 11200, color: '#FBB6A5' },
    { month: '10월', amount: 16800, color: '#FA8B70' },
    { month: '11월', amount: 19000, color: '#FA6D4C' },
    { month: '12월', amount: 21500, color: '#F95B33' },
  ],
  mannerScore: 4.9,
  mannerGrade: '매너학점 A+ (4.45/4.5)',
  punctualityRate: 98,
  noShowCount: 0,
  avgSettlementMinutes: 2,
  praiseTags: [
    { label: '시간 칼준수', count: 18, tone: 'indigo' },
    { label: '정산 빛삭', count: 16, tone: 'indigo' },
    { label: '안전 픽업 매너 최고', count: 12, tone: 'emerald' },
    { label: '조용한 식사 배려', count: 9, tone: 'neutral' },
  ],
};

export const PAST_SETTLEMENT_HISTORY = [
  {
    id: 'hist-1',
    title: '용현동 탕화쿵푸 마라탕 1/N',
    date: '12월 09일 · 7호관 앞',
    amount: 11500,
    saved: 3000,
    status: '정산 완료',
  },
  {
    id: 'hist-2',
    title: '인하대 후문 본죽 전복죽 N빵',
    date: '12월 05일 · 학생회관 로비',
    amount: 10800,
    saved: 2500,
    status: '정산 완료',
  },
  {
    id: 'hist-3',
    title: '교촌 허니콤보 반반 세트',
    date: '12월 02일 · 기숙사 로비',
    amount: 10500,
    saved: 3200,
    status: '정산 완료',
  },
];
