"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, Suspense } from "react";
import { FaGoogle } from "react-icons/fa";
import { SiNaver } from "react-icons/si";
import { LockKeyhole } from "lucide-react";
import { LogoMark } from "@/components/LogoMark";

function Spinner() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div
        className="h-12 w-12 animate-spin rounded-full border-4 border-neutral-300 border-t-miku-400 dark:border-neutral-700 dark:border-t-miku-400"
        role="status"
        aria-label="로딩 중"
      />
    </div>
  );
}

function SignInContent() {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/admin";

  useEffect(() => {
    if (status === "authenticated") {
      router.push(callbackUrl);
    }
  }, [status, router, callbackUrl]);

  if (status === "loading") {
    return <Spinner />;
  }

  return (
    <div className="site-container flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-3xl border-[1.5px] border-neutral-300 bg-white p-8 dark:border-neutral-700 dark:bg-neutral-900">
        <div className="mb-8 flex flex-col items-center text-center">
          <p className="mb-6 flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50">
            <LogoMark className="h-8 w-8 shrink-0" />
            <span>Hatsunemiku<span className="text-miku-500 dark:text-miku-400">.me</span></span>
          </p>
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-miku-400/10 ring-[1.5px] ring-miku-400/30">
            <LockKeyhole className="h-8 w-8 text-miku-400" aria-hidden />
          </div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">관리자 로그인</h1>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
            서비스 관리를 위해 로그인이 필요합니다.
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => signIn("google", { callbackUrl })}
            className="flex w-full items-center justify-center gap-3 rounded-full border-[1.5px] border-neutral-300 bg-white px-4 py-3.5 font-semibold text-neutral-800 transition-colors hover:bg-neutral-50 active:scale-[0.99]"
          >
            <FaGoogle className="text-xl text-red-500" aria-hidden />
            <span>Google 계정으로 계속하기</span>
          </button>

          <button
            onClick={() => signIn("naver", { callbackUrl })}
            className="flex w-full items-center justify-center gap-3 rounded-full bg-brand-naver px-4 py-3.5 font-semibold text-white transition-colors hover:bg-brand-naver-hover active:scale-[0.99]"
          >
            <SiNaver className="text-xl" aria-hidden />
            <span>네이버 계정으로 계속하기</span>
          </button>
        </div>

        <div className="mt-8 border-t border-neutral-300 pt-6 text-center dark:border-neutral-700">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            &copy; {new Date().getFullYear()} Hatsunemiku.me Admin
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <SignInContent />
    </Suspense>
  );
}
