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
 * - 열릴 때 다이얼로그 패널 자체로 포커스 이동 (버튼 포커스 링이 처음부터 보이지 않게)
 * - Tab/Shift+Tab이 모달 안에서만 순환
 * - 배경 요소에 inert 적용 (모달 조상의 형제들)
 * - 닫힐 때 열기 전 포커스 위치로 복귀
 * Escape 닫기는 각 모달의 기존 핸들러를 유지한다.
 */
export function useModalFocusTrap<T extends HTMLElement>(options?: {
  /** 'firstField'면 첫 입력란으로 포커스 (어드민 폼 모달용). 기본은 패널. */
  initialFocus?: 'panel' | 'firstField';
}) {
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

    // 첫 버튼으로 포커스를 보내면 포커스 링이 열린 직후부터 보인다.
    // 패널(tabIndex=-1)로 보내고, Tab을 눌렀을 때 첫 요소로 이동한다.
    const panel =
      root.getAttribute('role') === 'dialog'
        ? root
        : root.querySelector<HTMLElement>('[role="dialog"]');
    const initialTarget = panel ?? root;
    if (!initialTarget.hasAttribute('tabindex')) {
      initialTarget.setAttribute('tabindex', '-1');
    }
    // 어드민 폼 모달은 열자마자 바로 타이핑할 수 있게 첫 입력란으로 보낸다.
    const firstField =
      options?.initialFocus === 'firstField'
        ? root.querySelector<HTMLElement>(
            'input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled])',
          )
        : null;
    (firstField ?? initialTarget).focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const focusable = getFocusable();
      if (focusable.length === 0) {
        e.preventDefault();
        return;
      }
      const firstEl = focusable[0];
      const lastEl = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (!(active instanceof HTMLElement) || !focusable.includes(active)) {
        // 패널 자체에 포커스가 있는 상태: Tab은 첫 요소, Shift+Tab은 마지막 요소로.
        e.preventDefault();
        (e.shiftKey ? lastEl : firstEl).focus();
      } else if (e.shiftKey && active === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && active === lastEl) {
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
  }, [options?.initialFocus]);

  return ref;
}
