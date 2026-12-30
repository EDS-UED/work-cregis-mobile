import { presentCregisVerify, useAuthStore } from '@/store';
import { isCregisMockTradePassword } from '@/scenes/shared/cregisTradePasswordVerify';

/** 登录 / 进入 App · Google 验证器全屏单元（`CregisVerifyGate` · type `google`）。 */
export function presentCregisLoginGoogleVerify(onSuccess: () => void) {
  presentCregisVerify({
    type: 'google',
    validate: isCregisMockTradePassword,
    onSuccess: () => {
      useAuthStore.getState().queueSystemMessage();
      onSuccess();
    },
  });
}
