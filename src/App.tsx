import { useEffect, useState } from 'react';
import { PhoneShell } from './components/PhoneShell';
import { BottomTabBar, type MainTab } from './components/BottomTabBar';
import { OnboardingScreen } from './components/OnboardingScreen';
import { HomeFeedScreen } from './components/HomeFeedScreen';
import { PartyDetailScreen } from './components/PartyDetailScreen';
import { CreatePartyScreen } from './components/CreatePartyScreen';
import { ChatRoomScreen } from './components/ChatRoomScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { CampusMapScreen } from './components/CampusMapScreen';
import { MyPartiesScreen } from './components/MyPartiesScreen';
import {
  DEFAULT_CHAT_ROOM,
  DEFAULT_USER_PROFILE,
  INITIAL_MEAL_PARTIES,
  type ChatRoomState,
  type UserProfileData,
} from './data/mockData';
import {
  fetchMealPartiesFromSupabase,
  insertMealPartyToSupabase,
  subscribeMealPartiesRealtime,
  updateMealPartyMembersInSupabase,
  type MealParty,
  type NewMealPartyInput,
} from './lib/supabase';

type RouteScreen =
  | { type: 'onboarding' }
  | { type: 'main'; tab: MainTab }
  | { type: 'detail'; partyId: string }
  | { type: 'create' };

export default function App() {
  const [screen, setScreen] = useState<RouteScreen>({ type: 'onboarding' });
  const [parties, setParties] = useState<MealParty[]>(INITIAL_MEAL_PARTIES);
  const [joinedPartyIds, setJoinedPartyIds] = useState<string[]>(['party-maratang-1']);
  const [userProfile, setUserProfile] = useState<UserProfileData>(DEFAULT_USER_PROFILE);
  const [chatRoom, setChatRoom] = useState<ChatRoomState>(DEFAULT_CHAT_ROOM);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Initial Supabase fetch + Realtime subscription (INSERT, UPDATE, DELETE)
  useEffect(() => {
    let active = true;

    const loadInitialParties = async () => {
      const remoteParties = await fetchMealPartiesFromSupabase();
      if (active && remoteParties && remoteParties.length > 0) {
        setParties(remoteParties);
      }
    };
    void loadInitialParties();

    const unsubscribe = subscribeMealPartiesRealtime({
      onInsert: (newParty) => {
        setParties((prev) => {
          if (prev.some((p) => p.id === newParty.id)) return prev;
          return [newParty, ...prev];
        });
      },
      onUpdate: (updatedParty) => {
        setParties((prev) =>
          prev.map((p) => (p.id === updatedParty.id ? { ...p, ...updatedParty } : p)),
        );
      },
      onDelete: (deletedId) => {
        setParties((prev) => prev.filter((p) => p.id !== deletedId));
      },
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const handleCompleteAuth = (email: string, selectedStyles: string[]) => {
    setUserProfile((prev) => ({
      ...prev,
      email,
      preferredStyles: selectedStyles,
    }));
    setScreen({ type: 'main', tab: 'home' });
    showToast('인하공전 재학생 인증이 완료되었습니다!');
  };

  const handleSkipDemo = (selectedStyles: string[]) => {
    setUserProfile((prev) => ({
      ...prev,
      email: '202627037@itc.ac.kr',
      preferredStyles: selectedStyles,
    }));
    setScreen({ type: 'main', tab: 'home' });
    showToast('테스트 계정(202627037@itc.ac.kr)으로 로그인했어요');
  };

  const handleSelectParty = (party: MealParty) => {
    setScreen({ type: 'detail', partyId: party.id });
  };

  const handleCreateParty = async (
    payload: NewMealPartyInput,
    extra: { tags: string[]; walkMinutes: number },
  ) => {
    const { data: insertedRemote } = await insertMealPartyToSupabase(payload);

    const createdParty: MealParty = insertedRemote
      ? {
          ...insertedRemote,
          tags: extra.tags,
          walk_minutes: extra.walkMinutes,
          host_party_count: 14,
        }
      : {
          ...payload,
          id: `party-${Date.now()}`,
          created_at: new Date().toISOString(),
          tags: extra.tags,
          walk_minutes: extra.walkMinutes,
          host_party_count: 14,
        };

    setParties((prev) => {
      if (prev.some((p) => p.id === createdParty.id)) return prev;
      return [createdParty, ...prev];
    });
    setJoinedPartyIds((prev) =>
      prev.includes(createdParty.id) ? prev : [createdParty.id, ...prev],
    );
    setScreen({ type: 'main', tab: 'home' });
    showToast('새 공강 한끼 모임 방이 오픈되었어요!');
  };

  const handleJoinParty = async (party: MealParty) => {
    if (party.current_members >= party.max_members) {
      showToast('이미 정원이 마감된 모임이에요.');
      return;
    }
    const nextMembers = party.current_members + 1;

    // Optimistic state update
    setParties((prev) =>
      prev.map((item) =>
        item.id === party.id
          ? {
              ...item,
              current_members: nextMembers,
              urgency_badge:
                nextMembers >= item.max_members
                  ? '모집 완료'
                  : item.max_members - nextMembers === 1
                    ? `1자리 남음 · ${item.meet_time}`
                    : item.urgency_badge,
            }
          : item,
      ),
    );
    setJoinedPartyIds((prev) => (prev.includes(party.id) ? prev : [...prev, party.id]));

    await updateMealPartyMembersInSupabase(party.id, nextMembers);
    showToast(
      party.saved_delivery_fee_krw > 0
        ? `참여 완료! 배달비 ${party.saved_delivery_fee_krw.toLocaleString('ko-KR')}원을 아꼈어요`
        : '공강 한끼 모임 참여 신청이 완료되었어요!',
    );
  };

  const handleOpenPartyChat = (party: MealParty) => {
    setChatRoom((prev) => ({
      ...prev,
      partyId: party.id,
      roomTitle: `${party.campus_zone} ${party.category} (${party.max_members}명)`,
      meetSummary: `오늘 ${party.meet_time} · 인하공전 ${party.campus_zone} (도보 ${
        party.walk_minutes ?? 2
      }분)`,
      myMenuPrice: Math.max(4000, party.price_per_person_krw - 500),
      myDeliverySplit: party.meeting_type === '배달 1/N' ? 500 : 0,
      savedPerPerson: party.saved_delivery_fee_krw || 3500,
    }));
    setScreen({ type: 'main', tab: 'chat' });
  };

  const handleSendChatMessage = (text: string) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setChatRoom((prev) => ({
      ...prev,
      messages: [
        ...prev.messages,
        {
          id: `msg-${Date.now()}`,
          senderName: userProfile.nickname,
          senderRole: '나',
          isMe: true,
          text,
          timestamp: `${hh}:${mm}`,
        },
      ],
    }));
  };

  const handleSelectPollOption = (optionId: string) => {
    setChatRoom((prev) => {
      if (prev.votedOptionId === optionId) return prev;
      const updatedOptions = prev.pollOptions.map((opt) => {
        if (opt.id === optionId) return { ...opt, votes: opt.votes + 1 };
        if (opt.id === prev.votedOptionId && opt.votes > 0) {
          return { ...opt, votes: opt.votes - 1 };
        }
        return opt;
      });
      return {
        ...prev,
        pollOptions: updatedOptions,
        votedOptionId: optionId,
        voteConfirmed: false,
      };
    });
  };

  const handleConfirmVote = () => {
    setChatRoom((prev) => ({ ...prev, voteConfirmed: true }));
    showToast('가게 투표가 완료되었습니다!');
  };

  const handleCompletePayment = (method: '토스' | '카카오페이') => {
    setChatRoom((prev) => ({
      ...prev,
      myPaid: true,
      members: prev.members.map((m) =>
        m.name === '나' ? { ...m, status: 'paid', statusLabel: '나 입금완료' } : m,
      ),
    }));
    showToast(`${method}로 1/N 정산 송금이 완료되었어요!`);
  };

  const activePartyForDetail =
    screen.type === 'detail'
      ? parties.find((p) => p.id === screen.partyId) ?? parties[0]
      : null;

  const joinedParties = parties.filter((p) => joinedPartyIds.includes(p.id));
  const showBottomTabBar = screen.type === 'main';

  return (
    <PhoneShell>
      {/* Toast Notification inside Phone Viewport */}
      {toastMessage && (
        <div className="pointer-events-none absolute top-3 inset-x-4 z-50 flex justify-center">
          <div className="px-4 py-2.5 rounded-full bg-[#111827]/92 text-white text-[12px] font-semibold shadow-lg backdrop-blur-xs text-center">
            {toastMessage}
          </div>
        </div>
      )}

      {screen.type === 'onboarding' && (
        <OnboardingScreen
          initialStyles={userProfile.preferredStyles}
          onCompleteAuth={handleCompleteAuth}
          onSkipDemo={handleSkipDemo}
        />
      )}

      {screen.type === 'main' && screen.tab === 'home' && (
        <HomeFeedScreen
          parties={parties}
          onSelectParty={handleSelectParty}
          onOpenCreate={() => setScreen({ type: 'create' })}
        />
      )}

      {screen.type === 'main' && screen.tab === 'map' && (
        <CampusMapScreen parties={parties} onSelectParty={handleSelectParty} />
      )}

      {screen.type === 'main' && screen.tab === 'my-parties' && (
        <MyPartiesScreen
          activeParties={joinedParties}
          onSelectParty={handleSelectParty}
          onOpenChat={handleOpenPartyChat}
          onOpenCreate={() => setScreen({ type: 'create' })}
        />
      )}

      {screen.type === 'main' && screen.tab === 'chat' && (
        <ChatRoomScreen
          room={chatRoom}
          onBack={() => setScreen({ type: 'main', tab: 'home' })}
          onOpenWalkRoute={() => setScreen({ type: 'main', tab: 'map' })}
          onSendMessage={handleSendChatMessage}
          onSelectPollOption={handleSelectPollOption}
          onConfirmVote={handleConfirmVote}
          onCompletePayment={handleCompletePayment}
        />
      )}

      {screen.type === 'main' && screen.tab === 'profile' && (
        <ProfileScreen
          profile={userProfile}
          onOpenMyParties={() => setScreen({ type: 'main', tab: 'my-parties' })}
          onReverifyEmail={() => setScreen({ type: 'onboarding' })}
          onLogout={() => setScreen({ type: 'onboarding' })}
        />
      )}

      {screen.type === 'detail' && activePartyForDetail && (
        <PartyDetailScreen
          party={activePartyForDetail}
          isJoined={joinedPartyIds.includes(activePartyForDetail.id)}
          onBack={() => setScreen({ type: 'main', tab: 'home' })}
          onJoinParty={handleJoinParty}
          onOpenChat={handleOpenPartyChat}
          onNotify={showToast}
        />
      )}

      {screen.type === 'create' && (
        <CreatePartyScreen
          hostEmail={userProfile.email}
          onBack={() => setScreen({ type: 'main', tab: 'home' })}
          onCreateParty={handleCreateParty}
        />
      )}

      {showBottomTabBar && (
        <BottomTabBar
          activeTab={screen.tab}
          onSelectTab={(tab) => setScreen({ type: 'main', tab })}
          unreadChatCount={chatRoom.myPaid ? 0 : 1}
        />
      )}
    </PhoneShell>
  );
}
