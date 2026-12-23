import { DONE_TICK_DRAW_MS } from '@eds/internal/dist/animations/scene/sceneTiming.js';

/** `EgDoneTick` 描边结束后略作停留，再关验证（对齐 Showcase 完成态可读性）。 */
const EG_VERIFY_SUCCESS_HOLD_MS = 480;

/** 进入 `state === 'success'` 后 · 等待环上 tick 动画结束再关闭验证浮层。 */
export const CREGIS_VERIFY_SUCCESS_DISMISS_MS = DONE_TICK_DRAW_MS + EG_VERIFY_SUCCESS_HOLD_MS;