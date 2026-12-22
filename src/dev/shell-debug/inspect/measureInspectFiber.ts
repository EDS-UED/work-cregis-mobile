import type { InspectFrame, InspectFiber } from '@/dev/shell-debug/inspect/inspectTypes';
import { readPublicInstanceFromFiber } from '@/dev/shell-debug/inspect/inspectRnFiber';

type Measurable = {
  measureInWindow?: (
    callback: (x: number, y: number, width: number, height: number) => void,
  ) => void;
  measure?: (
    callback: (
      x: number,
      y: number,
      width: number,
      height: number,
      pageX: number,
      pageY: number,
    ) => void,
  ) => void;
};

export function measureInspectFiber(fiber: InspectFiber | null): Promise<InspectFrame | null> {
  const instance = readPublicInstanceFromFiber(fiber) as Measurable | null;
  if (!instance) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (frame: InspectFrame | null) => {
      if (settled) {
        return;
      }
      settled = true;
      resolve(frame);
    };

    try {
      if (typeof instance.measureInWindow === 'function') {
        instance.measureInWindow((left, top, width, height) => {
          finish({ left, top, width, height });
        });
      } else if (typeof instance.measure === 'function') {
        instance.measure((_x, _y, width, height, left, top) => {
          finish({ left, top, width, height });
        });
      } else {
        finish(null);
        return;
      }
    } catch {
      finish(null);
      return;
    }

    setTimeout(() => finish(null), 800);
  });
}

export function measureViewInWindow(view: unknown): Promise<InspectFrame | null> {
  const instance = view as Measurable | null;
  if (!instance || typeof instance.measureInWindow !== 'function') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      instance.measureInWindow?.((left, top, width, height) => {
        resolve({ left, top, width, height });
      });
    } catch {
      resolve(null);
    }
    setTimeout(() => resolve(null), 300);
  });
}
