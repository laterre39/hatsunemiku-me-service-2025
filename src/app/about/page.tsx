import {
  Coffee,
  ExternalLink,
  Mail,
  Link as LinkIcon,
  UserPlus,
} from 'lucide-react';
import { FaFacebook, FaInstagram, FaXTwitter, FaGithub } from 'react-icons/fa6';
import { SiNextdotjs, SiReact, SiTypescript, SiTailwindcss, SiVercel } from 'react-icons/si';
import React from 'react';
import { specialThanksList } from '@/data/specialThanksList';
import { PageHeader } from '@/components/PageHeader';
import { LogoMark } from '@/components/LogoMark';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About',
  description: 'Hatsunemiku.me 프로젝트와 팀 39AREA, 그리고 기술 스택을 소개합니다.',
  openGraph: {
    title: 'About | Hatsunemiku.me',
    description: 'Hatsunemiku.me 프로젝트와 팀 39AREA, 그리고 기술 스택을 소개합니다.',
    url: 'https://hatsunemiku.me/about',
  },
};

/*
 * 확정 목업(#page-about) 수치 기준.
 * 색 토큰: ink #111/#f1f1f1, ink-2 #333/#e5e5e5, sub #526161/#b3b3b3,
 * faint #687676/#a3a3a3, line #e4e8e8/#2c2c2c, line-soft #d8e0e0/#2c2c2c,
 * teal #0b6e66/#39c5bb, mint-band #e3f2f0/#10211f,
 * surface #fff/#1c1c1c. 섹션 간격 모바일 3rem / 데스크톱 4rem.
 */
const MEMBER_COLORS = ['#39c5bb', '#f2c94c', '#ff7aa8'] as const;

const getSocialIcon = (type: string) => {
  const iconProps = { size: 15, 'aria-hidden': true } as const;
  switch (type) {
    case 'instagram':
      return <FaInstagram {...iconProps} />;
    case 'x':
      return <FaXTwitter {...iconProps} />;
    case 'facebook':
      return <FaFacebook {...iconProps} />;
    case 'github':
      return <FaGithub {...iconProps} />;
    case 'link':
      return <LinkIcon {...iconProps} />;
    default:
      return <ExternalLink {...iconProps} />;
  }
};

const socialLabel = (type: string) =>
  ({ github: 'GitHub', instagram: 'Instagram', x: 'X', facebook: 'Facebook', link: '링크' })[type] ??
  '링크';

const teamMembers = [
  {
    name: 'MIKUMIKU',
    role: 'Project Lead & Developer',
    description: '하츠네 미쿠를 사랑하는 마음으로 프로젝트를 시작했습니다. 모두가 즐길 수 있는 공간이 되길 바랍니다.',
    tags: ['프로젝트 리드', '개발'],
    socials: [{ type: 'link', url: 'https://hatsunemiku.me/' }],
  },
];

/* 브랜드 타일은 라이트/다크 모두 같은 고정 배경을 써서 아이콘이 항상 보이게 한다. */
const techStack = [
  { name: 'Next.js', desc: 'React 프레임워크', tileClass: 'bg-black text-white', icon: <SiNextdotjs size={30} /> },
  { name: 'React', desc: 'UI 라이브러리', tileClass: 'bg-[#20232a] text-[#61dafb]', icon: <SiReact size={30} /> },
  { name: 'TypeScript', desc: '타입 안전성', tileClass: 'bg-[#3178c6] text-white', icon: <SiTypescript size={30} /> },
  { name: 'Tailwind CSS', desc: '유틸리티 스타일링', tileClass: 'bg-[#0f172a] text-[#38bdf8]', icon: <SiTailwindcss size={30} /> },
  { name: 'Vercel', desc: '배포와 호스팅', tileClass: 'bg-white text-black', icon: <SiVercel size={30} /> },
];

const projectDoes = [
  {
    title: '음악을 모으다',
    color: '#39c5bb',
    body: '오늘의 추천곡과 신곡·명곡 랭킹, 유튜브 플레이리스트로 지금 들을 곡을 찾습니다.',
  },
  {
    title: '일정을 전하다',
    color: '#f2c94c',
    body: '다가오는 보컬로이드 이벤트와 캐릭터 생일을 놓치지 않게 정리합니다.',
  },
  {
    title: '팬을 잇다',
    color: '#ff7aa8',
    body: '커뮤니티 링크와 갤러리로 같은 취향의 팬들이 모일 자리를 만듭니다.',
  },
];

/** 목업 .sec-head: 번호♪ + 제목 + 설명, 우측 아웃라인 영문, 하단 2px 선 + 민트 구간 */
function AboutSectionHead({
  no,
  word,
  title,
  description,
}: {
  no: string;
  word: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="relative isolate flex items-baseline justify-between gap-4 border-b-2 border-[#111] pb-3 dark:border-[#f1f1f1]">
      <span
        aria-hidden
        className="outline-word pointer-events-none absolute -top-[1.2rem] right-0 -z-10 whitespace-nowrap text-[clamp(2.75rem,9vw,5.25rem)] font-black uppercase opacity-65 md:-top-[1.6rem]"
      >
        {word}
      </span>
      <div className="flex min-w-0 flex-nowrap items-baseline gap-x-3">
        <span
          aria-hidden
          className="shrink-0 text-[13px] font-extrabold whitespace-nowrap tabular-nums tracking-[0.02em] text-[#0b6e66] dark:text-[#39c5bb]"
        >
          {no}
          <span className="ml-1.5 text-xs text-[#39c5bb]">♪</span>
        </span>
        <h2 className="shrink-0 text-[clamp(1.375rem,3vw,1.75rem)] font-extrabold whitespace-nowrap tracking-[-0.035em] text-[#111] dark:text-[#f1f1f1]">
          {title}
        </h2>
        {description && (
          <span className="hidden text-[13px] whitespace-nowrap text-[#526161] md:inline dark:text-[#b3b3b3]">
            {description}
          </span>
        )}
      </div>
      <span aria-hidden className="absolute -bottom-[2px] left-0 h-[3px] w-11 bg-[#39c5bb]" />
    </div>
  );
}

export default function AboutPage() {
  return (
    <div>
      {/* 페이지 제목: 다른 서브페이지와 같은 형식(ABOUT 워터마크+민트 도트+제목+설명) */}
      <PageHeader
        word="ABOUT"
        title={
          <>
            About <span className="text-[#39c5bb]">Hatsunemiku.me</span>
          </>
        }
        description="이곳은 하츠네 미쿠와 보컬로이드 문화를 사랑하는 모든 팬들을 위한 공간입니다."
        className=""
        titleClassName="text-[#111] dark:text-[#f1f1f1]"
        descriptionClassName="mt-2 max-w-2xl text-sm leading-relaxed break-keep text-[#526161] dark:text-[#b3b3b3]"
      />

      {/* 프로젝트 소개: 리드 문장 + 2열 본문 + 하는 일 3열 */}
      <section className="pt-10 sm:pt-12" aria-labelledby="about-project-title">
        <div id="about-project-title">
          <AboutSectionHead no="01" word="Project" title="프로젝트 소개" description="추천곡부터 이벤트까지, 한곳에서" />
        </div>
        <div className="mt-7">
          <p className="max-w-[54rem] text-[19px] leading-[1.65] font-extrabold tracking-[-0.015em] break-keep text-balance text-[#111] md:text-[22px] dark:text-[#f1f1f1]">
            <strong className="text-[#0b6e66] dark:text-[#39c5bb]">Hatsunemiku.me</strong>는 하츠네 미쿠와
            보컬로이드 음악을 사랑하는 팬들을 위한 비영리 팬 프로젝트입니다.
          </p>
          <div className="mt-5 grid gap-4 text-[15px] leading-[1.85] break-keep text-pretty text-[#333] min-[900px]:grid-cols-2 min-[900px]:gap-x-12 dark:text-[#e5e5e5]">
            <p>
              보컬로이드 정보는 유튜브와 니코니코, 각 커뮤니티에 흩어져 있어 처음 접하는 팬에게는 어디서부터
              봐야 할지 막막할 수 있습니다. 이곳은 그 정보들을 한국 팬이 한곳에서 확인할 수 있게 모으는 것을
              목표로 합니다.
            </p>
            <p>
              오늘의 추천곡과 신곡·명곡 랭킹으로 들을 곡을 찾고, 큐레이션한 유튜브 플레이리스트와 다가오는
              이벤트·보컬로이드 생일 일정을 확인할 수 있습니다. 커뮤니티 링크와 갤러리까지, 좋아하는 마음을
              이어갈 자리를 조금씩 넓혀가고 있습니다.
            </p>
          </div>
          <ul className="mt-9 grid border-t border-[#d8e0e0] min-[820px]:grid-cols-3 min-[820px]:border-t-0 dark:border-[#3a3a3a]">
            {projectDoes.map((item, index) => (
              <li
                key={item.title}
                className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 gap-y-1 border-b border-[#d8e0e0] py-4 min-[820px]:flex min-[820px]:flex-col min-[820px]:gap-2 min-[820px]:border-b-0 min-[820px]:border-t-[3px] min-[820px]:pt-[1.125rem] min-[820px]:pr-6 min-[820px]:[&:not(:first-child)]:border-l min-[820px]:[&:not(:first-child)]:border-l-[#d8e0e0] min-[820px]:[&:not(:first-child)]:pl-6 dark:border-[#3a3a3a] dark:min-[820px]:[&:not(:first-child)]:border-l-[#3a3a3a]"
                style={{ borderTopColor: item.color }}
              >
                <span
                  aria-hidden
                  className="row-span-2 pt-0.5 text-[13px] font-black tabular-nums text-[#0b6e66] min-[820px]:pt-0 dark:text-[#39c5bb]"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <b className="text-[15.5px] font-extrabold text-[#111] min-[820px]:text-[16.5px] dark:text-[#f1f1f1]">
                  {item.title}
                  <i
                    aria-hidden
                    className="ml-2 inline-block h-2 w-2 rounded-full align-[1px]"
                    style={{ backgroundColor: item.color }}
                  />
                </b>
                <span className="text-[13.5px] leading-[1.65] break-keep text-[#526161] min-[820px]:text-sm min-[820px]:leading-[1.7] dark:text-[#b3b3b3]">
                  {item.body}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 기술 스택: 민트 밴드(전체 너비) 위 카드 그리드 */}
      <section
        className="relative isolate mt-6 py-6 [clip-path:inset(0_-100vmax)] md:mt-8 md:py-8"
        aria-labelledby="about-stack-title"
      >
        <div
          aria-hidden
          className="absolute inset-0 -z-10 border-y border-[#d3dada] bg-[#e3f2f0] shadow-[0_0_0_100vmax_#e3f2f0] dark:border-[#3a3a3a] dark:bg-[#10211f] dark:shadow-[0_0_0_100vmax_#10211f]"
        />
        <div id="about-stack-title">
          <AboutSectionHead no="02" word="Stack" title="기술 스택" description="사이트를 만드는 도구들" />
        </div>
        <p className="mt-6 leading-relaxed break-keep text-[#526161] dark:text-[#b3b3b3]">
          사용자 친화적인 인터페이스와 안정적인 정보 제공을 위해, 다음 기술들을 사용했습니다.
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {techStack.map((tech) => (
            <li
              key={tech.name}
              className="flex flex-col items-start gap-2.5 rounded-xl border-[1.5px] border-[#d8e0e0] bg-white p-[1.125rem] text-[15px] font-extrabold text-[#111] max-md:last:col-span-full dark:border-[#3a3a3a] dark:bg-[#1c1c1c] dark:text-[#f1f1f1]"
            >
              <span
                aria-hidden
                className={`flex h-11 w-11 items-center justify-center overflow-hidden rounded-[10px] shadow-[inset_0_0_0_1px_#d8e0e0] dark:shadow-[inset_0_0_0_1px_#2c2c2c] ${tech.tileClass}`}
              >
                {tech.icon}
              </span>
              <span>{tech.name}</span>
              <span className="text-[12.5px] leading-[1.55] font-semibold break-keep text-[#526161] dark:text-[#b3b3b3]">
                {tech.desc}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* 팀 소개: 39AREA 워드마크 인트로 + MIKUMIKU 카드 + 편집자 모집 카드 */}
      <section className="pt-6 md:pt-8" aria-labelledby="about-team-title">
        <div id="about-team-title">
          <AboutSectionHead no="03" word="Team" title="팀 소개" description="팬심으로 만드는 사람들" />
        </div>
        <div className="mt-6 flex flex-wrap items-end gap-x-10 gap-y-3 md:mt-7">
          <p className="text-[clamp(2rem,5vw,2.75rem)] leading-none font-black tracking-[-0.02em] text-[#111] dark:text-[#f1f1f1]">
            <span className="text-[#0b6e66] dark:text-[#39c5bb]">39</span>AREA
            <span aria-hidden className="ml-1.5 align-[0.35em] text-[0.55em] text-[#39c5bb]">
              ♪
            </span>
          </p>
          <div className="min-w-0 flex-[1_1_18rem] pb-1">
            <p className="text-[15.5px] leading-[1.65] font-bold break-keep text-[#333] dark:text-[#e5e5e5]">
              하츠네 미쿠와 보컬로이드를 사랑하는 마음으로 만든 팬 프로젝트입니다. 소식과 이벤트를 함께
              정리하고 전할 편집자를 찾고 있습니다.
            </p>
            <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-[12.5px] font-bold tabular-nums text-[#526161] dark:text-[#b3b3b3]">
              <span>
                <b className="font-black text-[#0b6e66] dark:text-[#39c5bb]">01</b> MEMBER · EDITOR WANTED
              </span>
              {teamMembers.map((member, index) => (
                <span key={member.name} className="inline-flex items-center gap-[0.4375rem]">
                  <i
                    aria-hidden
                    className="h-[7px] w-[7px] flex-none rounded-full"
                    style={{ backgroundColor: MEMBER_COLORS[index] }}
                  />
                  {member.tags[0]}
                </span>
              ))}
              <span className="inline-flex items-center gap-[0.4375rem]">
                <i aria-hidden className="h-[7px] w-[7px] flex-none rounded-full bg-[#ff7bac]" />
                편집자 모집중
              </span>
            </p>
          </div>
        </div>

        <ul className="mt-7 grid max-w-[56rem] gap-5 md:grid-cols-2">
          {teamMembers.map((member, index) => {
            const color = MEMBER_COLORS[index];
            return (
              <li
                key={member.name}
                className="relative flex flex-col rounded-2xl border-[1.5px] border-[#d3dada] bg-white px-[1.375rem] pt-[1.625rem] pb-[1.375rem] transition-[transform,border-color] duration-[180ms] hover:-translate-y-[3px] hover:border-[#bcd9d5] md:px-[1.625rem] md:pt-[1.875rem] md:pb-6 dark:border-[#3a3a3a] dark:bg-[#1c1c1c] dark:hover:border-[#2e4a46]"
              >
                <div className="mb-[1.375rem] flex items-center justify-between gap-4">
                  <span
                    aria-hidden
                    className="text-[13px] font-black tracking-[0.04em] tabular-nums text-[#0b6e66] dark:text-[#39c5bb]"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span aria-hidden className="text-[11.5px] font-black tracking-[0.14em] text-[#687676] dark:text-[#a3a3a3]">
                    39AREA
                  </span>
                </div>

                <LogoMark className="mb-5 h-[4.25rem] w-[4.25rem] md:h-[4.75rem] md:w-[4.75rem]" />
                <h3 className="text-[21px] font-black tracking-[-0.01em] text-[#111] dark:text-[#f1f1f1]">
                  {member.name}
                </h3>
                <p className="mt-2.5 inline-flex items-center gap-[0.4375rem] self-start text-[11px] font-black tracking-[0.08em] text-[#526161] uppercase dark:text-[#b3b3b3]">
                  <i aria-hidden className="h-[7px] w-[7px] flex-none rounded-full" style={{ backgroundColor: color }} />
                  {member.role}
                </p>

                <blockquote className="mt-5 flex-1">
                  <span aria-hidden className="block h-[1.375rem] text-[2rem] leading-none font-black text-[#c9d8d5] dark:text-[#33413e]">
                    &ldquo;
                  </span>
                  <p className="mt-1.5 text-[14.5px] leading-[1.8] break-keep text-[#333] dark:text-[#e5e5e5]">
                    {member.description}
                  </p>
                </blockquote>

                <ul className="mt-5 flex flex-wrap gap-[0.4375rem]" aria-label={`${member.name} 담당 영역`}>
                  {member.tags.map((tag) => (
                    <li
                      key={tag}
                      className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full border-[1.5px] border-[#d8e0e0] px-2.5 text-[12.5px] font-bold text-[#333] dark:border-[#3a3a3a] dark:text-[#e5e5e5]"
                    >
                      <i aria-hidden className="h-1.5 w-1.5 flex-none rounded-full" style={{ backgroundColor: color }} />
                      {tag}
                    </li>
                  ))}
                </ul>

                <div className="mt-[1.375rem] flex flex-wrap gap-2 border-t border-[#d3dada] pt-[1.375rem] dark:border-[#3a3a3a]">
                  {member.socials.map((social) => (
                    <a
                      key={social.type}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${member.name} ${socialLabel(social.type)}`}
                      className="inline-flex min-h-[42px] items-center gap-[0.4375rem] rounded-full border-[1.5px] border-[#d3dada] bg-white px-[0.9375rem] text-[13px] font-bold text-[#333] transition-colors hover:border-[#0b6e66] hover:text-[#0b6e66] dark:border-[#3a3a3a] dark:bg-[#1c1c1c] dark:text-[#e5e5e5] dark:hover:border-[#39c5bb] dark:hover:text-[#39c5bb]"
                    >
                      {getSocialIcon(social.type)}
                      {socialLabel(social.type)}
                    </a>
                  ))}
                </div>
              </li>
            );
          })}

          {/* 편집자 모집 카드: 빈 자리임을 점선 테두리로 드러낸다 */}
          <li className="relative flex flex-col rounded-2xl border-[1.5px] border-dashed border-[#d8e0e0] bg-white px-[1.375rem] pt-[1.625rem] pb-[1.375rem] transition-[transform,border-color] duration-[180ms] hover:-translate-y-[3px] hover:border-[#bcd9d5] md:px-[1.625rem] md:pt-[1.875rem] md:pb-6 dark:border-[#3a3a3a] dark:bg-[#1c1c1c] dark:hover:border-[#2e4a46]">
            <div className="mb-[1.375rem] flex items-center justify-between gap-4">
              <span
                aria-hidden
                className="text-[13px] font-black tracking-[0.04em] tabular-nums text-[#526161] dark:text-[#b3b3b3]"
              >
                02
              </span>
              <span aria-hidden className="text-[11.5px] font-black tracking-[0.14em] text-[#687676] dark:text-[#a3a3a3]">
                39AREA
              </span>
            </div>

            <span
              aria-hidden
              className="mb-5 flex h-[4.25rem] w-[4.25rem] items-center justify-center rounded-2xl border-[1.5px] border-dashed border-[#d8e0e0] text-[#687676] md:h-[4.75rem] md:w-[4.75rem] dark:border-[#3a3a3a] dark:text-[#a3a3a3]"
            >
              <UserPlus className="h-8 w-8" />
            </span>
            <h3 className="text-[21px] font-black tracking-[-0.01em] text-[#111] dark:text-[#f1f1f1]">
              편집자 모집중
            </h3>
            <p className="mt-2.5 inline-flex items-center gap-[0.4375rem] self-start text-[11px] font-black tracking-[0.08em] text-[#526161] uppercase dark:text-[#b3b3b3]">
              <i aria-hidden className="h-[7px] w-[7px] flex-none rounded-full bg-[#ff7bac]" />
              Editor
            </p>

            <blockquote className="mt-5 flex-1">
              <span aria-hidden className="block h-[1.375rem] text-[2rem] leading-none font-black text-[#c9d8d5] dark:text-[#33413e]">
                &ldquo;
              </span>
              <p className="mt-1.5 text-[14.5px] leading-[1.8] break-keep text-[#333] dark:text-[#e5e5e5]">
                보컬로이드 소식과 이벤트, 플레이리스트를 함께 정리할 편집자를 찾고 있어요. 좋아하는
                마음이면 충분합니다.
              </p>
            </blockquote>

            <ul className="mt-5 flex flex-wrap gap-[0.4375rem]" aria-label="편집자 담당 영역">
              {['뉴스 정리', '이벤트 등록', '플레이리스트 큐레이션'].map((tag) => (
                <li
                  key={tag}
                  className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full border-[1.5px] border-[#d8e0e0] px-2.5 text-[12.5px] font-bold text-[#333] dark:border-[#3a3a3a] dark:text-[#e5e5e5]"
                >
                  <i aria-hidden className="h-1.5 w-1.5 flex-none rounded-full bg-[#ff7bac]" />
                  {tag}
                </li>
              ))}
            </ul>

            <div className="mt-[1.375rem] flex flex-wrap gap-2 border-t border-[#d3dada] pt-[1.375rem] dark:border-[#3a3a3a]">
              <a
                href="mailto:contact@hatsunemiku.me"
                aria-label="편집자 지원 문의하기"
                className="inline-flex min-h-[42px] items-center gap-[0.4375rem] rounded-full border-[1.5px] border-[#39c5bb] bg-[#39c5bb] px-[0.9375rem] text-[13px] font-bold text-[#04211e] transition-colors hover:bg-[#4fd0c6]"
              >
                <Mail size={15} aria-hidden />
                문의하기
              </a>
            </div>
          </li>
        </ul>
      </section>

      {/* 기여 및 피드백: 피아노롤 패널 + CTA 행 */}
      <section className="pt-12 md:pt-16" aria-labelledby="about-join-title">
        <div id="about-join-title">
          <AboutSectionHead no="04" word="Join" title="기여 및 피드백" />
        </div>
        <div
          className="mt-6 grid gap-6 rounded-2xl border-[1.5px] border-[#d8e0e0] bg-[#f4f9f8] p-6 min-[900px]:grid-cols-[minmax(0,1fr)_auto] min-[900px]:items-center min-[900px]:gap-10 min-[900px]:p-9 dark:border-[#3a3a3a] dark:bg-[#101a19]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(11,110,102,.10) 0 1px, transparent 1px 56px), repeating-linear-gradient(0deg, rgba(11,110,102,.10) 0 1px, transparent 1px 28px)',
          }}
        >
          <div>
            <p className="text-[17px] leading-[1.6] font-extrabold tracking-[-0.015em] break-keep text-[#111] md:text-[19px] dark:text-[#f1f1f1]">
              이 프로젝트는 오픈소스로 운영되며, 여러분의 참여를 언제나 환영합니다.
            </p>
            <p className="mt-2 text-sm leading-[1.75] break-keep text-[#526161] dark:text-[#b3b3b3]">
              기능 제안, 버그 리포트, 디자인 개선 등 어떤 형태의 기여든 소중히 생각하겠습니다.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href="mailto:contact@hatsunemiku.me"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#39c5bb] px-[1.375rem] text-[14.5px] font-extrabold whitespace-nowrap text-[#04211e] transition-colors hover:bg-[#5fd8cf] max-[479px]:flex-[1_1_100%]"
            >
              <Mail size={16} aria-hidden />
              문의하기
            </a>
            <a
              href="https://buymeacoffee.com/mikumiku"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-[1.5px] border-[#111] bg-white px-[1.375rem] text-[14.5px] font-extrabold whitespace-nowrap text-[#111] transition-colors hover:border-[#0b6e66] hover:text-[#0b6e66] max-[479px]:flex-[1_1_100%] dark:border-[#f1f1f1] dark:bg-[#1c1c1c] dark:text-[#f1f1f1] dark:hover:border-[#39c5bb] dark:hover:text-[#39c5bb]"
            >
              <Coffee size={16} aria-hidden />
              개발자에게 커피 사주기
            </a>
          </div>
        </div>
      </section>

      {/* Special Thanks: 크레딧 롤 */}
      <section className="pt-12 md:pt-16" aria-labelledby="about-thanks-title">
        <div id="about-thanks-title">
          <AboutSectionHead no="05" word="Thanks" title="Special Thanks" description="이 사이트를 가능하게 해주신 분들" />
        </div>
        <ul className="mt-2">
          {specialThanksList.map(({ name, contribution, links }, index) => (
            <li
              key={name}
              className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1 border-b border-[#d3dada] px-1 py-[1.125rem] transition-colors hover:bg-[#f7f8f8] md:grid-cols-[3rem_minmax(0,5fr)_minmax(0,7fr)_auto] dark:border-[#3a3a3a] dark:hover:bg-[#1c1c1c]"
            >
              <span
                aria-hidden
                className="text-[13px] font-black tabular-nums text-[#0b6e66] dark:text-[#39c5bb]"
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <b className="flex min-w-0 items-center gap-[0.5625rem] text-[16.5px] font-extrabold tracking-[-0.01em] break-keep text-[#111] dark:text-[#f1f1f1]">
                <i
                  aria-hidden
                  className="h-2 w-2 flex-none rounded-full"
                  style={{ backgroundColor: MEMBER_COLORS[index % MEMBER_COLORS.length] }}
                />
                {name}
              </b>
              <span className="col-start-2 text-sm leading-[1.7] break-keep text-[#526161] md:col-start-auto dark:text-[#b3b3b3]">
                {contribution}
              </span>
              <span className="col-start-3 row-start-1 flex items-center gap-1 md:col-start-auto md:row-start-auto">
                {links?.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${name} 링크`}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-[#526161] transition-colors hover:bg-[#e3f2f0] hover:text-[#0b6e66] dark:text-[#b3b3b3] dark:hover:bg-[#10211f] dark:hover:text-[#39c5bb]"
                  >
                    {getSocialIcon(link.type)}
                  </a>
                ))}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center text-[13px] font-bold tracking-[0.06em] text-[#687676] dark:text-[#a3a3a3]">
          THANK YOU
          <span aria-hidden className="mx-2 text-[#39c5bb]">
            ♪
          </span>
          39
        </p>
      </section>
    </div>
  );
}
