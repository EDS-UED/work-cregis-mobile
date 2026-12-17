import { create } from 'zustand';

import type { AddressBookList } from '@/scenes/address-book/addressBookMock';
import type { AddressTokenChoice } from '@/scenes/address-book/addressTokenChoices';

export type AddressDraft = {
  id: string;
  alias: string;
  address: string;
};

type PendingAddressBatch = {
  list: AddressBookList;
  token: AddressTokenChoice;
  drafts: AddressDraft[];
};

type AddressAddFlowState = {
  list: AddressBookList;
  token: AddressTokenChoice | null;
  drafts: AddressDraft[];
  pending: PendingAddressBatch | null;
  /** 校验通过后，地址簿页展示一次「操作成功」。 */
  notice: 'success' | null;
  begin: (list: AddressBookList) => void;
  selectToken: (token: AddressTokenChoice) => void;
  addDraft: (alias: string, address: string) => void;
  removeDraft: (id: string) => void;
  confirm: () => void;
  takePending: () => PendingAddressBatch | null;
  takeNotice: () => 'success' | null;
  cancel: () => void;
};

export const useAddressAddFlow = create<AddressAddFlowState>((set, get) => ({
  list: 'whitelist',
  token: null,
  drafts: [],
  pending: null,
  notice: null,
  begin: (list) => set({ list, token: null, drafts: [], pending: null, notice: null }),
  selectToken: (token) => set({ token }),
  addDraft: (alias, address) =>
    set((state) => ({
      drafts: [...state.drafts, { id: `draft-${Date.now()}`, alias, address }],
    })),
  removeDraft: (id) =>
    set((state) => ({ drafts: state.drafts.filter((item) => item.id !== id) })),
  confirm: () => {
    const { list, token, drafts } = get();
    if (!token || drafts.length === 0) {
      set({ token: null, drafts: [], pending: null });
      return;
    }
    set({ pending: { list, token, drafts }, notice: 'success', token: null, drafts: [] });
  },
  takePending: () => {
    const pending = get().pending;
    if (pending) set({ pending: null });
    return pending;
  },
  takeNotice: () => {
    const notice = get().notice;
    if (notice) set({ notice: null });
    return notice;
  },
  cancel: () => set({ token: null, drafts: [], pending: null, notice: null }),
}));
