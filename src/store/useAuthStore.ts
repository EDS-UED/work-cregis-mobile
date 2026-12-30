import { create } from 'zustand';

/** 退出后落点。冷启动与登出回已有账户登录页；注销账户回欢迎页。 */
export type SignedOutEntry = 'welcome' | 'account';

type AuthState = {
  isAuthenticated: boolean;
  userName: string | null;
  signedOutEntry: SignedOutEntry;
  /** 登录流通过 Google 验证后，首页系统消息待展示一次。 */
  systemMessagePending: boolean;
  queueSystemMessage: () => void;
  dismissSystemMessage: () => void;
  signIn: (userName: string) => void;
  /** 欢迎页继续进入主界面。没有账号时不写入姓名。 */
  enterApp: () => void;
  /** 登出：回到已有账户的登录页。 */
  signOut: () => void;
  /** 注销账户：回到创建账户的欢迎页。 */
  signOutToCreateAccount: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  userName: null,
  signedOutEntry: 'account',
  systemMessagePending: false,
  queueSystemMessage: () => set({ systemMessagePending: true }),
  dismissSystemMessage: () => set({ systemMessagePending: false }),
  signIn: (userName) => set({ isAuthenticated: true, userName }),
  enterApp: () => set({ isAuthenticated: true }),
  signOut: () =>
    set({
      isAuthenticated: false,
      userName: null,
      signedOutEntry: 'account',
      systemMessagePending: false,
    }),
  signOutToCreateAccount: () =>
    set({
      isAuthenticated: false,
      userName: null,
      signedOutEntry: 'welcome',
      systemMessagePending: false,
    }),
}));
