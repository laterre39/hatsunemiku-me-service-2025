'use client';

import { useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * 모달 포커스 트랩 공용 훅.
 * 오버레이 루트에 ref를 붙이면:
 * - 열릴 때 첫 포커스 가능 요소로 포커스 이동
 * - Tab/Shift+Tab이 모달 안에서만 순환
 * - 배경 요소에 inert 적용 (모달 조상의 형제들)
 * - 닫힐 때 열기 전 포커스 위치로 복귀
 * Escape 닫기는 각 모달의 기존 핸들러를 유지한다.
 */
export function useModalFocusTrap<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    // 배경 inert: 루트에서 body까지 올라가며 각 단계의 형제를 비활성화
    const inerted: HTMLElement[] = [];
    let node: HTMLElement | null = root;
    while (node && node !== document.body) {
      const parent: HTMLElement | null = node.parentElement;
      if (parent) {
        for (const sibling of Array.from(parent.children)) {
          if (sibling !== node && sibling instanceof HTMLElement) {
            if (!sibling.hasAttribute('inert')) {
              sibling.setAttribute('inert', '');
              inerted.push(sibling);
            }
          }
        }
      }
      node = parent;
    }

    const getFocusable = () =>
      Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );

    const first = getFocusable()[0];
    (first ?? root).focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const focusable = getFocusable();
      if (focusable.length === 0) {
        e.preventDefault();
        return;
      }
      const firstEl = focusable[0];
      const lastEl = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown, true);

    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      for (const el of inerted) el.removeAttribute('inert');
      previouslyFocused?.focus();
    };
  }, []);

  return ref;
}
