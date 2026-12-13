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
import Image from 'next/image';
import { specialThanksList } from '@/data/specialThanksList';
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
 * teal #0b6e66/#39c5bb, mint-band #e3f2f0/#10211f, hero-band #f4f9f8/#101a19,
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
    avatarUrl: '/about/miku_profile.png',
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
    body: '커뮤니티 추천곡과 신곡·전체 랭킹으로 지금 들을 곡을 찾습니다.',
  },
  {
    title: '소식을 전하다',
    color: '#f2c94c',
    body: '이벤트 일정과 공식 뉴스를 놓치지 않게 정리합니다.',
  },
  {
    title: '팬을 잇다',
    color: '#ff7aa8',
    body: '플레이리스트와 갤러리, 커뮤니티 링크로 팬끼리 이어집니다.',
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
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
        <span aria-hidden className="text-[13px] font-extrabold tabular-nums tracking-[0.02em] text-[#0b6e66] dark:text-[#39c5bb]">
          {no}
          <span className="ml-1.5 text-xs text-[#39c5bb]">♪</span>
        </span>
        <h2 className="text-[clamp(1.375rem,3vw,1.75rem)] font-extrabold tracking-[-0.035em] text-[#111] dark:text-[#f1f1f1]">
          {title}
        </h2>
        {description && (
          <span className="hidden text-[13px] text-[#526161] sm:inline dark:text-[#b3b3b3]">{description}</span>
        )}
      </div>
      <span aria-hidden className="absolute -bottom-[2px] left-0 h-[3px] w-11 bg-[#39c5bb]" />
    </div>
  );
}

export default function AboutPage() {
  return (
    <div>
      {/* 히어로: 피아노롤 격자 밴드(전체 너비) + 우측 아웃라인 ABOUT, 타이틀+한 줄 소개만 */}
      <header className="relative isolate -mt-10 pt-7 pb-6 [clip-path:inset(0_-100vmax)] sm:-mt-14 md:pt-10 md:pb-8">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 border-b border-[#e4e8e8] bg-[#f4f9f8] shadow-[0_0_0_100vmax_#f4f9f8] dark:border-[#2c2c2c] dark:bg-[#101a19] dark:shadow-[0_0_0_100vmax_#101a19]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(11,110,102,.10) 0 1px, transparent 1px 56px), repeating-linear-gradient(0deg, rgba(11,110,102,.10) 0 1px, transparent 1px 28px)',
          }}
        />
        <span
          aria-hidden
          className="outline-word pointer-events-none absolute top-2 -right-2 -z-10 whitespace-nowrap text-[clamp(3.5rem,12vw,8rem)] font-black uppercase opacity-55"
        >
          About
        </span>
        <h1 className="max-w-[40rem] text-[clamp(2.125rem,6vw,3.375rem)] leading-[1.16] font-extrabold tracking-tight text-[#111] dark:text-[#f1f1f1]">
          About <span className="text-[#39c5bb]">Hatsunemiku.me</span>
        </h1>
        <p className="mt-3 max-w-[42rem] text-base leading-[1.7] break-keep text-[#526161] md:text-[17px] dark:text-[#b3b3b3]">
          이곳은 하츠네 미쿠와 보컬로이드 문화를 사랑하는 모든 팬들을 위한 공간입니다.
        </p>
      </header>

      {/* 프로젝트 소개: 리드 문장 + 2열 본문 + 하는 일 3열 */}
      <section className="pt-6 md:pt-8" aria-labelledby="about-project-title">
        <div id="about-project-title">
          <AboutSectionHead no="01" word="Project" title="프로젝트 소개" description="추천곡부터 이벤트까지, 한곳에" />
        </div>
        <div className="mt-7">
          <p className="max-w-[54rem] text-[19px] leading-[1.65] font-extrabold tracking-[-0.015em] break-keep text-[#111] md:text-[22px] dark:text-[#f1f1f1]">
            <strong className="text-[#0b6e66] dark:text-[#39c5bb]">Hatsunemiku.me</strong>는 하츠네 미쿠와
            보컬로이드 음악을 사랑하는 팬들을 위한 비영리 팬 프로젝트입니다.
          </p>
          <div className="mt-5 grid gap-3.5 text-[15px] leading-[1.85] break-keep text-[#333] min-[900px]:grid-cols-2 min-[900px]:gap-x-12 dark:text-[#e5e5e5]">
            <p>
              흩어져 있는 다양한 정보를 한곳에 모아 한국 팬들이 보다 쉽고 깊이 있게 보컬로이드 문화를 즐길 수
              있도록 돕는 것을 목표로 하고 있습니다.
            </p>
            <p>앞으로의 활동 많은 기대 부탁드립니다.</p>
          </div>
          <ul className="mt-9 grid border-t border-[#d8e0e0] min-[820px]:grid-cols-3 min-[820px]:border-t-0 dark:border-[#2c2c2c]">
            {projectDoes.map((item, index) => (
              <li
                key={item.title}
                className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 gap-y-1 border-b border-[#d8e0e0] py-4 min-[820px]:flex min-[820px]:flex-col min-[820px]:gap-2 min-[820px]:border-b-0 min-[820px]:border-t-[3px] min-[820px]:pt-[1.125rem] min-[820px]:pr-6 min-[820px]:[&:not(:first-child)]:border-l min-[820px]:[&:not(:first-child)]:border-l-[#d8e0e0] min-[820px]:[&:not(:first-child)]:pl-6 dark:border-[#2c2c2c] dark:min-[820px]:[&:not(:first-child)]:border-l-[#2c2c2c]"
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
          className="absolute inset-0 -z-10 border-y border-[#e4e8e8] bg-[#e3f2f0] shadow-[0_0_0_100vmax_#e3f2f0] dark:border-[#2c2c2c] dark:bg-[#10211f] dark:shadow-[0_0_0_100vmax_#10211f]"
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
              className="flex flex-col items-start gap-2.5 rounded-xl border border-[#d8e0e0] bg-white p-[1.125rem] text-[15px] font-extrabold text-[#111] max-md:last:col-span-full dark:border-[#2c2c2c] dark:bg-[#1c1c1c] dark:text-[#f1f1f1]"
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
                className="relative flex flex-col overflow-hidden rounded-2xl border border-[#111] px-[1.375rem] pt-[1.625rem] pb-[1.375rem] shadow-[0_16px_30px_-24px_rgba(4,33,30,.5)] transition-[transform,border-color] duration-[180ms] [--about-surface:#ffffff] hover:-translate-y-[3px] hover:border-[#0b6e66] md:px-[1.625rem] md:pt-[1.875rem] md:pb-6 dark:border-[#f1f1f1] dark:[--about-surface:#1c1c1c] dark:hover:border-[#39c5bb]"
                style={
                  {
                    '--member': color,
                    background: `linear-gradient(180deg, color-mix(in srgb, ${color} 9%, var(--about-surface, #ffffff)) 0, var(--about-surface, #ffffff) 9.5rem)`,
                  } as React.CSSProperties
                }
              >
                <span aria-hidden className="absolute inset-x-0 top-0 h-[5px]" style={{ backgroundColor: color }} />
                <div className="mb-[1.375rem] flex items-center justify-between gap-4">
                  <span
                    aria-hidden
                    className="inline-flex min-h-7 items-center rounded-full px-2.5 text-[13px] font-black tracking-[0.04em] tabular-nums text-[#04211e]"
                    style={{ backgroundColor: color }}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span aria-hidden className="text-[11.5px] font-black tracking-[0.14em] text-[#687676] dark:text-[#a3a3a3]">
                    39AREA
                  </span>
                </div>

                <Image
                  src={member.avatarUrl}
                  alt={member.name}
                  width={76}
                  height={76}
                  className="mb-5 h-[4.25rem] w-[4.25rem] rounded-full object-cover shadow-[0_0_0_5px_#e3f2f0] md:h-[4.75rem] md:w-[4.75rem] dark:shadow-[0_0_0_5px_#10211f]"
                />
                <h3 className="text-[21px] font-black tracking-[-0.01em] text-[#111] dark:text-[#f1f1f1]">
                  {member.name}
                </h3>
                <p className="mt-2.5 inline-flex items-center gap-[0.4375rem] self-start rounded-[5px] bg-[#e3f2f0] px-2 py-[0.3125rem] text-[11px] font-black tracking-[0.08em] text-[#0b6e66] uppercase dark:bg-[#10211f] dark:text-[#39c5bb]">
                  <i aria-hidden className="h-[7px] w-[7px] flex-none rounded-full" style={{ backgroundColor: color }} />
                  {member.role}
                </p>

                <blockquote className="mt-5 flex-1">
                  <span aria-hidden className="block h-[1.375rem] text-[2rem] leading-none font-black" style={{ color }}>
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
                      className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full border border-[#d8e0e0] px-2.5 text-[12.5px] font-bold text-[#333] dark:border-[#2c2c2c] dark:text-[#e5e5e5]"
                    >
                      <i aria-hidden className="h-1.5 w-1.5 flex-none rounded-full" style={{ backgroundColor: color }} />
                      {tag}
                    </li>
                  ))}
                </ul>

                <div className="mt-[1.375rem] flex flex-wrap gap-2 border-t border-[#e4e8e8] pt-[1.375rem] dark:border-[#2c2c2c]">
                  {member.socials.map((social) => (
                    <a
                      key={social.type}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${member.name} ${socialLabel(social.type)}`}
                      className="inline-flex min-h-[42px] items-center gap-[0.4375rem] rounded-full border border-[#e4e8e8] bg-white px-[0.9375rem] text-[13px] font-bold text-[#333] transition-colors hover:border-[#0b6e66] hover:text-[#0b6e66] dark:border-[#2c2c2c] dark:bg-[#1c1c1c] dark:text-[#e5e5e5] dark:hover:border-[#39c5bb] dark:hover:text-[#39c5bb]"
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
          <li className="relative flex flex-col overflow-hidden rounded-2xl border border-dashed border-[#c9a3b5] bg-[#fff7fa] px-[1.375rem] pt-[1.625rem] pb-[1.375rem] transition-[transform,border-color] duration-[180ms] hover:-translate-y-[3px] hover:border-[#ff7bac] md:px-[1.625rem] md:pt-[1.875rem] md:pb-6 dark:border-[#5c3a48] dark:bg-[#1e1a1c] dark:hover:border-[#ff7bac]">
            <span aria-hidden className="absolute inset-x-0 top-0 h-[5px] bg-[#ff7bac]" />
            <div className="mb-[1.375rem] flex items-center justify-between gap-4">
              <span
                aria-hidden
                className="inline-flex min-h-7 items-center rounded-full bg-[#ff7bac] px-2.5 text-[13px] font-black tracking-[0.04em] tabular-nums text-[#2b0a18]"
              >
                02
              </span>
              <span aria-hidden className="text-[11.5px] font-black tracking-[0.14em] text-[#687676] dark:text-[#a3a3a3]">
                39AREA
              </span>
            </div>

            <span
              aria-hidden
              className="mb-5 flex h-[4.25rem] w-[4.25rem] items-center justify-center rounded-full border border-dashed border-[#ff7bac] bg-white text-[#d14d7e] shadow-[0_0_0_5px_#fdeef4] md:h-[4.75rem] md:w-[4.75rem] dark:bg-[#1c1c1c] dark:text-[#ff7bac] dark:shadow-[0_0_0_5px_#2a1e24]"
            >
              <UserPlus className="h-8 w-8" />
            </span>
            <h3 className="text-[21px] font-black tracking-[-0.01em] text-[#111] dark:text-[#f1f1f1]">
              편집자 모집중
            </h3>
            <p className="mt-2.5 inline-flex items-center gap-[0.4375rem] self-start rounded-[5px] bg-[#fdeef4] px-2 py-[0.3125rem] text-[11px] font-black tracking-[0.08em] text-[#b03a63] uppercase dark:bg-[#2a1e24] dark:text-[#ff7bac]">
              <i aria-hidden className="h-[7px] w-[7px] flex-none rounded-full bg-[#ff7bac]" />
              Editor
            </p>

            <blockquote className="mt-5 flex-1">
              <span aria-hidden className="block h-[1.375rem] text-[2rem] leading-none font-black text-[#ff7bac]">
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
                  className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full border border-[#e8ccd8] px-2.5 text-[12.5px] font-bold text-[#333] dark:border-[#4a323d] dark:text-[#e5e5e5]"
                >
                  <i aria-hidden className="h-1.5 w-1.5 flex-none rounded-full bg-[#ff7bac]" />
                  {tag}
                </li>
              ))}
            </ul>

            <div className="mt-[1.375rem] flex flex-wrap gap-2 border-t border-[#f0dbe4] pt-[1.375rem] dark:border-[#3a2a31]">
              <a
                href="mailto:contact@hatsunemiku.me"
                aria-label="편집자 지원 문의하기"
                className="inline-flex min-h-[42px] items-center gap-[0.4375rem] rounded-full border border-[#ff7bac] bg-[#ff7bac] px-[0.9375rem] text-[13px] font-bold text-[#2b0a18] transition-colors hover:bg-[#ff93bd]"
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
          className="mt-6 grid gap-6 rounded-2xl border border-[#d8e0e0] bg-[#f4f9f8] p-6 min-[900px]:grid-cols-[minmax(0,1fr)_auto] min-[900px]:items-center min-[900px]:gap-10 min-[900px]:p-9 dark:border-[#2c2c2c] dark:bg-[#101a19]"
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
              className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1 border-b border-[#e4e8e8] px-1 py-[1.125rem] transition-colors hover:bg-[#f7f8f8] md:grid-cols-[3rem_minmax(0,5fr)_minmax(0,7fr)_auto] dark:border-[#2c2c2c] dark:hover:bg-[#1c1c1c]"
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
