"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { LogOut, X } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { AnimatedOverlay } from "./motion";

interface LogoutButtonProps {
  className?: string;
  iconSize?: number;
  children?: React.ReactNode;
}

export default function LogoutButton({ className, iconSize = 16, children }: LogoutButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" });
  };

  return (
    <>
      <button onClick={() => setIsModalOpen(true)} className={className}>
        <LogOut size={iconSize} />
        {children || "로그아웃"}
      </button>

      <AnimatePresence>
      {isModalOpen && (
        <AnimatedOverlay
          key="logout-modal"
          variant="center"
          onBackdropClick={() => setIsModalOpen(false)}
          backdropClassName="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          panelRole="dialog"
          panelAriaLabel="로그아웃"
          panelClassName="w-full max-w-sm rounded-2xl border-[1.5px] border-[var(--line)] bg-[var(--bg)] p-6 shadow-2xl"
        >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[var(--ink)]">로그아웃</h2>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <p className="text-[var(--ink)] mb-8">
              정말로 로그아웃 하시겠습니까?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-xl px-5 py-2.5 text-sm font-medium text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)] transition-colors"
              >
                취소
              </button>
              <button
                onClick={handleLogout}
                className="rounded-xl bg-red-500/10 px-6 py-2.5 text-sm font-bold text-red-700 dark:text-red-400 hover:bg-red-500/20 transition-colors border-[1.5px] border-red-500/20"
              >
                로그아웃
              </button>
            </div>
        </AnimatedOverlay>
      )}
      </AnimatePresence>
    </>
  );
}
