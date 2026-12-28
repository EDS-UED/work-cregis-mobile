import { create } from 'zustand';

export type HomeMultiSignMember = {
  name: string;
  email: string;
  colorIndex: number;
  joined: boolean;
};

export type HomeMultiSignInvite = {
  id: string;
  todoId: string;
  inviterName: string;
  inviterEmail: string;
  inviterColorIndex: number;
  invitedAt: string;
  amount: string;
  currency: string;
  senderAddress: string;
  recipientAddress: string;
  expired: boolean;
};

export type HomeMultiSignOverlay = 'cancel' | 'fail' | 'network' | 'shard' | null;

export type HomeMultiSignSession = {
  todoId: string;
  role: 'initiator' | 'participant';
  status: 'waiting' | 'ready' | 'signing' | 'broadcasting';
  requiredCount: number;
  joinedCount: number;
  thresholdM: number;
  thresholdN: number;
  amount: string;
  currency: string;
  businessType: 'paymentRequest' | 'withdrawal';
  initiatorName: string;
  senderAddress: string;
  recipientAddress: string;
  minerFee: string;
  mpcNetwork: string;
  members: HomeMultiSignMember[];
};

type HomeMultiSignState = {
  session: HomeMultiSignSession | null;
  invites: HomeMultiSignInvite[];
  overlay: HomeMultiSignOverlay;
  pendingJoinInviteId: string | null;
  signingNonce: number;
  startInitiatorSession: (session: HomeMultiSignSession) => void;
  startParticipantSession: (session: HomeMultiSignSession) => void;
  setSessionStatus: (status: HomeMultiSignSession['status']) => void;
  markReady: () => void;
  setMinerFee: (minerFee: string) => void;
  setMpcNetwork: (mpcNetwork: string) => void;
  setOverlay: (overlay: HomeMultiSignOverlay) => void;
  setPendingJoinInviteId: (inviteId: string | null) => void;
  retrySigning: () => void;
  clearSession: () => void;
  setInvites: (invites: HomeMultiSignInvite[]) => void;
  removeInvite: (id: string) => void;
  clearInvites: () => void;
};

export const useHomeMultiSignStore = create<HomeMultiSignState>((set, get) => ({
  session: null,
  invites: [],
  overlay: null,
  pendingJoinInviteId: null,
  signingNonce: 0,
  startInitiatorSession: (session) => set({ session, overlay: null, signingNonce: 0 }),
  startParticipantSession: (session) => set({ session, overlay: null, signingNonce: 0 }),
  setSessionStatus: (status) =>
    set((state) => (state.session ? { session: { ...state.session, status } } : state)),
  markReady: () =>
    set((state) => {
      const session = state.session;
      if (!session) {
        return state;
      }
      const members = session.members.map((member, index) => ({
        ...member,
        joined: index < session.requiredCount,
      }));
      return {
        session: {
          ...session,
          status: 'ready',
          members,
          joinedCount: session.requiredCount,
        },
      };
    }),
  setMinerFee: (minerFee) =>
    set((state) => (state.session ? { session: { ...state.session, minerFee } } : state)),
  setMpcNetwork: (mpcNetwork) =>
    set((state) => (state.session ? { session: { ...state.session, mpcNetwork } } : state)),
  setOverlay: (overlay) => set({ overlay }),
  setPendingJoinInviteId: (pendingJoinInviteId) => set({ pendingJoinInviteId }),
  retrySigning: () =>
    set((state) => ({ overlay: null, signingNonce: state.signingNonce + 1 })),
  clearSession: () =>
    set({ session: null, overlay: null, pendingJoinInviteId: null, signingNonce: 0 }),
  setInvites: (invites) => set({ invites }),
  removeInvite: (id) => set({ invites: get().invites.filter((invite) => invite.id !== id) }),
  clearInvites: () => set({ invites: [] }),
}));