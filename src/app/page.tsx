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
      <section className="relative overflow-hidden bg-[#f4f9f8] dark:bg-[#101a19]">
        {/* 하단 파형 스트립: 상단 세그먼트 바 영역은 비워 둔다 */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 flex h-16 items-end justify-center gap-[3px] opacity-25 dark:opacity-20">
          {[10,22,14,30,18,38,24,44,28,52,34,46,26,40,20,34,14,26,10,20,32,18,42,24,36,16,28,12,22,30,15,25,11,19,29,13,23,9].map((h,i)=>(
            <span key={i} className="w-[3px] shrink-0 rounded-full" style={{height:h,backgroundColor:i%7===3?'#FF7BAC':'#39C5BB'}} />
          ))}
        </div>
        <div className="site-container relative py-12 md:py-16">
          <YouTubeSlider picks={picks} />
        </div>
      </section>

      <div className="overflow-hidden py-3">
        <Marquee variant="mint" tilt="-rotate-[0.7deg]" />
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
          variant="pink"
          tilt="rotate-[0.45deg]"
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
      <section className="border-t border-[#e4e8e8] bg-[#f2f5f5] dark:border-[#2c2c2c] dark:bg-[#161616]">
        <div className="site-container py-6 md:py-8">
          <Reveal>
            <p className="mb-2 text-xs font-extrabold tracking-[0.14em] text-[#0b6e66] dark:text-[#39C5BB]">
              CV01<span className="mx-1.5 text-[#39C5BB]">/</span>VIRTUAL SINGER<span className="mx-1.5 text-[#39C5BB]">/</span>2007.08.31
            </p>
            <h2 className="text-[1.375rem] font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50 md:text-2xl">하츠네 미쿠 소개</h2>
            <MikuIntroduction />
          </Reveal>
        </div>
      </section>

      {/* 생일 팝업 + 폭죽 */}
      <MikuBirthdayConfetti birthdays={birthdays} />
    </>
  );
}
