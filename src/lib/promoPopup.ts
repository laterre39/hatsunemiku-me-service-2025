import { isHttpsUrl, isValidDateValue } from "@/lib/validation";

export interface PromoPopupInput {
  title: string;
  description: string | null;
  image_url: string | null;
  link_url: string | null;
  button_label: string;
  is_active: boolean;
  display_scope: "all" | "home";
  priority: number;
  starts_at: Date | null;
  ends_at: Date | null;
}

function optionalText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

/** 링크는 내부 경로(/...) 또는 https URL만 허용한다. */
function isValidLinkUrl(value: string): boolean {
  return value.startsWith("/") || isHttpsUrl(value);
}

/**
 * 어드민 입력 검증. 통과하면 Prisma data 형태, 실패하면 에러 메시지를 돌려준다.
 */
export function parsePromoPopupInput(
  body: Record<string, unknown>,
): { data: PromoPopupInput } | { error: string } {
  const title = optionalText(body.title);
  if (!title) return { error: "제목을 입력해 주세요." };

  const imageUrl = optionalText(body.image_url);
  if (imageUrl && !isHttpsUrl(imageUrl)) {
    return { error: "이미지 URL은 https 주소여야 합니다." };
  }

  const linkUrl = optionalText(body.link_url);
  if (linkUrl && !isValidLinkUrl(linkUrl)) {
    return { error: "링크 URL은 내부 경로(/...) 또는 https 주소여야 합니다." };
  }

  const displayScope = body.display_scope === "home" ? "home" : "all";

  const priority =
    typeof body.priority === "number" && Number.isInteger(body.priority)
      ? body.priority
      : 0;

  const startsAt = optionalText(body.starts_at);
  const endsAt = optionalText(body.ends_at);
  if (startsAt && !isValidDateValue(startsAt)) {
    return { error: "노출 시작 일시가 올바르지 않습니다." };
  }
  if (endsAt && !isValidDateValue(endsAt)) {
    return { error: "노출 종료 일시가 올바르지 않습니다." };
  }
  if (startsAt && endsAt && new Date(startsAt) >= new Date(endsAt)) {
    return { error: "노출 종료는 시작보다 뒤여야 합니다." };
  }

  return {
    data: {
      title,
      description: optionalText(body.description),
      image_url: imageUrl,
      link_url: linkUrl,
      button_label: optionalText(body.button_label) ?? "자세히 보기",
      is_active: body.is_active !== false,
      display_scope: displayScope,
      priority,
      starts_at: startsAt ? new Date(startsAt) : null,
      ends_at: endsAt ? new Date(endsAt) : null,
    },
  };
}
