import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

export interface MealParty {
  id: string;
  title: string;
  meeting_type: '배달 1/N' | '같이 먹기' | string;
  price_per_person_krw: number;
  saved_delivery_fee_krw: number;
  category: string;
  host_name: string;
  host_department: string;
  host_manner_score: number;
  campus_zone: string;
  meet_time: string;
  current_members: number;
  max_members: number;
  urgency_badge: string;
  image_url: string | null;
  created_at: string;
  // Optional client enrichment fields for UI badges & details
  tags?: string[];
  host_party_count?: number;
  walk_minutes?: number;
  spot_detail?: string;
}

export type NewMealPartyInput = Omit<MealParty, 'id' | 'created_at' | 'tags' | 'host_party_count' | 'walk_minutes' | 'spot_detail'>;

export const isSupabaseConfigured: boolean = (() => {
  if (
    !SUPABASE_URL ||
    !SUPABASE_ANON_KEY ||
    SUPABASE_URL === 'YOUR_SUPABASE_URL' ||
    SUPABASE_ANON_KEY === 'YOUR_SUPABASE_ANON_KEY'
  ) {
    return false;
  }
  try {
    const parsed = new URL(SUPABASE_URL);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
})();

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

export function normalizeItcEmail(rawInput: string): string {
  const trimmed = rawInput.trim().toLowerCase();
  if (!trimmed) return '';
  if (trimmed.endsWith('@itc.ac.kr')) return trimmed;
  if (trimmed.includes('@')) {
    const localPart = trimmed.split('@')[0];
    return localPart ? `${localPart}@itc.ac.kr` : '';
  }
  return `${trimmed}@itc.ac.kr`;
}

function mapSupabaseAuthErrorToKorean(errorMessage: string): string {
  const lower = errorMessage.toLowerCase();
  if (
    lower.includes('rate limit') ||
    lower.includes('too many requests') ||
    lower.includes('429') ||
    lower.includes('over_email_send_rate_limit') ||
    lower.includes('security purposes')
  ) {
    return '이메일 발송 한도를 초과했어요. 1분 정도 기다린 후 다시 시도해 주세요.';
  }
  if (lower.includes('failed to fetch') || lower.includes('network') || lower.includes('fetch')) {
    return '네트워크 연결이 원활하지 않습니다. 와이파이 또는 데이터 연결을 확인해 주세요.';
  }
  if (lower.includes('invalid') && lower.includes('email')) {
    return '올바른 인하공전 웹메일(@itc.ac.kr) 형식으로 입력해 주세요.';
  }
  if (lower.includes('expired') || lower.includes('token') || lower.includes('otp')) {
    return '인증번호가 올바르지 않거나 만료되었어요. 6자리 숫자를 다시 확인해 주세요.';
  }
  return '인증 처리 중 일시적인 오류가 발생했어요. 잠시 후 다시 시도해 주세요.';
}

export async function sendCampusOtp(rawInput: string): Promise<{
  ok: boolean;
  email: string;
  isMock: boolean;
  message: string;
}> {
  const email = normalizeItcEmail(rawInput);
  if (!email) {
    return {
      ok: false,
      email: '',
      isMock: !supabase,
      message: '학번 또는 인하공전 웹메일 아이디를 먼저 입력해 주세요.',
    };
  }

  if (!supabase) {
    return {
      ok: true,
      email,
      isMock: true,
      message: `${email}로 테스트 인증번호를 발송했어요. 아래에 숫자 6자리(예: 123456)를 입력해 주세요.`,
    };
  }

  try {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
      },
    });
    if (error) {
      return {
        ok: false,
        email,
        isMock: false,
        message: mapSupabaseAuthErrorToKorean(error.message),
      };
    }
    return {
      ok: true,
      email,
      isMock: false,
      message: `${email}로 6자리 인증번호를 보냈어요. 메일함을 확인해 주세요.`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    return {
      ok: false,
      email,
      isMock: false,
      message: mapSupabaseAuthErrorToKorean(msg),
    };
  }
}

export async function verifyCampusOtp(
  email: string,
  token: string,
): Promise<{
  ok: boolean;
  isMock: boolean;
  message: string;
}> {
  const cleanToken = token.replace(/\D/g, '').slice(0, 6);
  if (cleanToken.length !== 6) {
    return {
      ok: false,
      isMock: !supabase,
      message: '인증번호 6자리 숫자를 정확히 입력해 주세요.',
    };
  }

  if (!supabase) {
    return {
      ok: true,
      isMock: true,
      message: '인하공전 재학생 인증이 완료되었습니다!',
    };
  }

  try {
    const { error } = await supabase.auth.verifyOtp({
      email,
      token: cleanToken,
      type: 'email',
    });
    if (error) {
      return {
        ok: false,
        isMock: false,
        message: mapSupabaseAuthErrorToKorean(error.message),
      };
    }
    return {
      ok: true,
      isMock: false,
      message: '인하공전 재학생 인증이 완료되었습니다!',
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    return {
      ok: false,
      isMock: false,
      message: mapSupabaseAuthErrorToKorean(msg),
    };
  }
}

export async function fetchMealPartiesFromSupabase(): Promise<MealParty[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('meal_parties')
      .select(
        'id, title, meeting_type, price_per_person_krw, saved_delivery_fee_krw, category, host_name, host_department, host_manner_score, campus_zone, meet_time, current_members, max_members, urgency_badge, image_url, created_at',
      )
      .order('created_at', { ascending: false });

    if (error || !data) {
      return null;
    }
    return data as MealParty[];
  } catch {
    return null;
  }
}

export async function insertMealPartyToSupabase(
  payload: NewMealPartyInput,
): Promise<{ data: MealParty | null; errorMessage?: string }> {
  if (!supabase) {
    return { data: null };
  }
  try {
    const { data, error } = await supabase
      .from('meal_parties')
      .insert([
        {
          title: payload.title,
          meeting_type: payload.meeting_type,
          price_per_person_krw: payload.price_per_person_krw,
          saved_delivery_fee_krw: payload.saved_delivery_fee_krw,
          category: payload.category,
          host_name: payload.host_name,
          host_department: payload.host_department,
          host_manner_score: payload.host_manner_score,
          campus_zone: payload.campus_zone,
          meet_time: payload.meet_time,
          current_members: payload.current_members,
          max_members: payload.max_members,
          urgency_badge: payload.urgency_badge,
          image_url: payload.image_url,
        },
      ])
      .select(
        'id, title, meeting_type, price_per_person_krw, saved_delivery_fee_krw, category, host_name, host_department, host_manner_score, campus_zone, meet_time, current_members, max_members, urgency_badge, image_url, created_at',
      )
      .single();

    if (error) {
      return { data: null, errorMessage: error.message };
    }
    return { data: data as MealParty };
  } catch (err) {
    return {
      data: null,
      errorMessage: err instanceof Error ? err.message : '방 생성 중 오류가 발생했습니다.',
    };
  }
}

export async function updateMealPartyMembersInSupabase(
  partyId: string,
  nextMembers: number,
): Promise<{ data: MealParty | null; errorMessage?: string }> {
  if (!supabase) {
    return { data: null };
  }
  try {
    const { data, error } = await supabase
      .from('meal_parties')
      .update({ current_members: nextMembers })
      .eq('id', partyId)
      .select(
        'id, title, meeting_type, price_per_person_krw, saved_delivery_fee_krw, category, host_name, host_department, host_manner_score, campus_zone, meet_time, current_members, max_members, urgency_badge, image_url, created_at',
      )
      .single();

    if (error) {
      return { data: null, errorMessage: error.message };
    }
    return { data: data as MealParty };
  } catch (err) {
    return {
      data: null,
      errorMessage: err instanceof Error ? err.message : '참여 상태 업데이트 중 오류가 발생했습니다.',
    };
  }
}

export function subscribeMealPartiesRealtime(handlers: {
  onInsert: (party: MealParty) => void;
  onUpdate: (party: MealParty) => void;
  onDelete: (partyId: string) => void;
}): () => void {
  if (!supabase) {
    return () => {};
  }

  const channel: RealtimeChannel = supabase
    .channel('meal_parties_realtime')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'meal_parties' },
      (payload) => {
        if (payload.new) {
          handlers.onInsert(payload.new as MealParty);
        }
      },
    )
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'meal_parties' },
      (payload) => {
        if (payload.new) {
          handlers.onUpdate(payload.new as MealParty);
        }
      },
    )
    .on(
      'postgres_changes',
      { event: 'DELETE', schema: 'public', table: 'meal_parties' },
      (payload) => {
        const deletedId = (payload.old as { id?: string } | null)?.id;
        if (deletedId) {
          handlers.onDelete(deletedId);
        }
      },
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
