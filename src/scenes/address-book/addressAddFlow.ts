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
  /** 新建地址扫码成功后，由地址录入页取走并填入。 */
  scannedAddress: string | null;
  /** 进入本次添加时，该名单里已经存在的地址。 */
  knownAddresses: string[];
  begin: (list: AddressBookList, knownAddresses?: string[]) => void;
  selectToken: (token: AddressTokenChoice) => void;
  addDraft: (alias: string, address: string) => void;
  removeDraft: (id: string) => void;
  confirm: () => void;
  takePending: () => PendingAddressBatch | null;
  takeNotice: () => 'success' | null;
  setScannedAddress: (address: string) => void;
  takeScannedAddress: () => string | null;
  cancel: () => void;
};

export const useAddressAddFlow = create<AddressAddFlowState>((set, get) => ({
  list: 'whitelist',
  token: null,
  drafts: [],
  pending: null,
  notice: null,
  scannedAddress: null,
  knownAddresses: [],
  begin: (list, knownAddresses = []) =>
    set({
      list,
      token: null,
      drafts: [],
      pending: null,
      notice: null,
      scannedAddress: null,
      knownAddresses,
    }),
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
  setScannedAddress: (address) => set({ scannedAddress: address }),
  takeScannedAddress: () => {
    const scannedAddress = get().scannedAddress;
    if (scannedAddress) set({ scannedAddress: null });
    return scannedAddress;
  },
  cancel: () =>
    set({
      token: null,
      drafts: [],
      pending: null,
      notice: null,
      scannedAddress: null,
      knownAddresses: [],
    }),
}));
