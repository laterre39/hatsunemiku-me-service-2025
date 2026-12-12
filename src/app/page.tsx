import { YouTubeSlider } from '@/components/YouTubeSlider';
import { MikuIntroduction } from '@/components/MikuIntroduction';
import { EventSchedule } from '@/components/EventSchedule';
import { RankingComponent } from '@/components/RankingComponent';
import { MikuBirthdayConfetti } from '@/components/MikuBirthdayConfetti';
import { VocaloidCommunity } from '@/components/VocaloidCommunity';
import { SectionHeader } from '@/components/SectionHeader';
import { Marquee } from '@/components/Marquee';
import { Reveal } from '@/components/Reveal';
import { getVocaEvents } from '@/services/eventService';
import { getVocaPicks } from '@/services/pickService';
import { getVocaCommunities } from '@/services/communityService';
import { getVocaBirthdays } from '@/services/birthdayService';

export default async function Home() {
  const [events, picks, communities, birthdays] = await Promise.all([
    getVocaEvents(),
    getVocaPicks(),
    getVocaCommunities(),
    getVocaBirthdays(),
  ]);

  return (
    <>
      {/* 오늘의 추천곡: 피아노롤 배경 + 대형 PICK 타이포 */}
      <section className="piano-roll relative overflow-hidden">
        <span
          aria-hidden
          className="outline-word absolute -top-4 right-0 text-[26vw] font-black uppercase lg:text-[11rem]"
        >
          PICK
        </span>
        <div className="site-container relative py-12 md:py-16">
          <YouTubeSlider picks={picks} />
        </div>
      </section>

      <div className="overflow-hidden py-3">
        <Marquee tilt="-rotate-[0.5deg]" />
      </div>

      {/* 신곡 랭킹: 최근 90일 */}
      <section>
        <div className="site-container py-12 md:py-16">
          <Reveal>
            <SectionHeader
              word="NEW"
              title="신곡 랭킹"
              description="최근 3개월 안에 발표된 보컬로이드 곡 · VocaDB 제공"
            />
            <RankingComponent period="recent" />
          </Reveal>
        </div>
      </section>

      {/* 전체 보카로곡 랭킹: 테마 연동 배경 (라이트 옅은 민트 / 다크 짙은 청록) */}
      <section className="bg-[#e9f7f5] dark:bg-[#0d2422]">
        <div className="site-container py-12 md:py-16">
          <Reveal>
            <SectionHeader
              word="RANKING"
              title="보카로곡 랭킹"
              description="전체 기간 보컬로이드 인기곡 · VocaDB 제공"
            />
            <RankingComponent period="all" showMoreLink />
          </Reveal>
        </div>
      </section>

      <div className="overflow-hidden py-3">
        <Marquee
          tilt="rotate-[0.5deg]"
          items={[
            'EVENT',
            '39AREA',
            'COMMUNITY',
            'HATSUNE MIKU',
            'VOCALOID',
            '39',
          ]}
        />
      </div>

      {/* 이벤트: 전체 너비 섹션 */}
      <section>
        <div className="site-container py-12 md:py-16">
          <Reveal>
            <SectionHeader
              word="EVENT"
              title="이벤트 일정"
              description="보컬로이드 관련 이벤트를 안내합니다"
            />
            <EventSchedule events={events} />
          </Reveal>
        </div>
      </section>

      {/* 커뮤니티: 전체 너비 섹션 (이벤트와 분리) */}
      <section className="border-t border-neutral-200 bg-[#f6f7f7] dark:border-[#2c2c2c] dark:bg-[#141414]">
        <div className="site-container py-12 md:py-16">
          <Reveal>
            <SectionHeader
              word="COMMUNITY"
              title="커뮤니티"
              description="국내 보컬로이드 커뮤니티 모음"
            />
            <VocaloidCommunity communities={communities} />
          </Reveal>
        </div>
      </section>

      {/* 소개: 타이틀 → 일러스트 → 콘텐츠 */}
      <section className="border-t border-neutral-200 dark:border-[#2c2c2c]">
        <div className="site-container py-12 md:py-16">
          <Reveal>
            <SectionHeader word="MIKU" title="하츠네 미쿠 소개" />
            <MikuIntroduction />
          </Reveal>
        </div>
      </section>

      {/* 생일 팝업 + 폭죽 */}
      <MikuBirthdayConfetti birthdays={birthdays} />
    </>
  );
}
