import prisma from "@/lib/prisma";
import { unstable_cache } from "next/cache";

export interface PromoPopup {
  id: number;
  title: string;
  description: string | null;
  imageUrl: string | null;
  linkUrl: string | null;
  buttonLabel: string;
  displayScope: "all" | "home";
  priority: number;
  startsAt: string | null;
  endsAt: string | null;
}

/**
 * 켜져 있는 홍보·공지 팝업 목록 (우선순위 높은 순).
 * 노출 기간 판정은 클라이언트에서 해 캐시 경계와 무관하게 정확히 끊는다.
 * 테이블이 아직 운영 DB에 없으면(마이그레이션 전) 빈 목록으로 사이트를 막지 않는다.
 */
export const getActivePromoPopups = unstable_cache(
  async (): Promise<PromoPopup[]> => {
    try {
      const popups = await prisma.vocaPromoPopup.findMany({
        where: { is_active: true },
        orderBy: [{ priority: "desc" }, { id: "desc" }],
      });
      return popups.map((popup: {
        id: number;
        title: string;
        description: string | null;
        image_url: string | null;
        link_url: string | null;
        button_label: string;
        display_scope: string;
        priority: number;
        starts_at: Date | null;
        ends_at: Date | null;
      }) => ({
        id: popup.id,
        title: popup.title,
        description: popup.description,
        imageUrl: popup.image_url,
        linkUrl: popup.link_url,
        buttonLabel: popup.button_label,
        displayScope: popup.display_scope === "home" ? "home" : "all",
        priority: popup.priority,
        startsAt: popup.starts_at?.toISOString() ?? null,
        endsAt: popup.ends_at?.toISOString() ?? null,
      }));
    } catch (error) {
      console.error("Error fetching promo popups:", error);
      return [];
    }
  },
  ["voca-promo-popups-list"],
  {
    revalidate: 300,
    tags: ["voca-promo-popups"],
  },
);
