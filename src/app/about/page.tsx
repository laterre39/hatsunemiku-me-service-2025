import {
  ExternalLink,
  Mail,
  Quote,
  Link as LinkIcon,
} from 'lucide-react';
import { FaFacebook, FaInstagram, FaXTwitter, FaGithub } from 'react-icons/fa6';
import { SiNextdotjs, SiReact, SiTypescript, SiTailwindcss, SiVercel } from 'react-icons/si';
import React from 'react';
import Image from 'next/image';
import { specialThanksList } from '@/data/specialThanksList';
import { SectionHeader } from '@/components/SectionHeader';
import { characterColor } from '@/components/characterColors';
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

const getSocialIcon = (type: string) => {
  const iconProps = {
    size: 20,
    className: 'text-neutral-500 transition-colors group-hover:text-miku-500 dark:text-neutral-400 dark:group-hover:text-miku-400',
  };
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

const teamMembers = [
  {
    name: 'MIKUMIKU',
    role: 'Project Lead & Developer',
    avatarUrl: '/about/miku_profile.png',
    description: '하츠네 미쿠를 사랑하는 마음으로 프로젝트를 시작했습니다. 모두가 즐길 수 있는 공간이 되길 바랍니다.',
    tags: ['프로젝트 리드', '개발'],
    socials: [{ type: 'link', url: 'https://hatsunemiku.me/' }],
  },
  {
    name: 'JOWON',
    role: 'Developer',
    avatarUrl: '/about/miku_profile.png',
    description: '미쿠의 목소리가 더 많은 사람들에게 닿을 수 있도록, 안정적인 서비스를 위해 노력하겠습니다.',
    tags: ['개발', '안정적인 서비스'],
    socials: [{ type: 'link', url: 'https://hatsunemiku.me/' }],
  },
  {
    name: '치즈나베',
    role: 'Developer',
    avatarUrl: '/about/miku_profile.png',
    description: '보컬로이드 씬의 즐거움을 함께 나누고 싶습니다. 기술로써 그 마음에 기여합니다.',
    tags: ['개발', '보컬로이드 씬'],
    socials: [{ type: 'link', url: 'https://hatsunemiku.me/' }],
  },
];

/* 브랜드 타일은 라이트/다크 모두 같은 고정 배경을 써서 아이콘이 항상 보이게 한다. */
const techStack = [
  { name: 'Next.js', tileClass: 'bg-black text-white', icon: <SiNextdotjs size={36} /> },
  { name: 'React', tileClass: 'bg-[#20232a] text-[#61dafb]', icon: <SiReact size={36} /> },
  { name: 'TypeScript', tileClass: 'bg-[#3178c6] text-white', icon: <SiTypescript size={36} /> },
  { name: 'Tailwind CSS', tileClass: 'bg-[#0f172a] text-[#38bdf8]', icon: <SiTailwindcss size={36} /> },
  { name: 'Vercel', tileClass: 'bg-black text-white', icon: <SiVercel size={36} /> },
];

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-4xl">
      {/* 헤더: 타이틀 + 한 줄 소개만 */}
      <header className="mb-12 overflow-hidden sm:mb-16">
        <span aria-hidden className="outline-word block whitespace-nowrap text-[13vw] font-black uppercase sm:text-6xl lg:text-7xl">
          About
        </span>
        <div className="relative -mt-[4.5vw] sm:-mt-6">
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl dark:text-neutral-50">
            About <span className="text-miku-500 dark:text-miku-400">Hatsunemiku.me</span>
          </h1>
          <p className="mt-3 text-base text-neutral-500 sm:text-lg dark:text-neutral-400">
            이곳은 하츠네 미쿠와 보컬로이드 문화를 사랑하는 모든 팬들을 위한 공간입니다.
          </p>
        </div>
      </header>

      <div className="section-stack">
        {/* 프로젝트 소개 */}
        <section>
          <SectionHeader word="Project" title="프로젝트 소개" />
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 sm:p-8 dark:border-neutral-800 dark:bg-neutral-900">
            <p className="mb-4 text-xs font-bold tracking-[0.2em] text-miku-600 dark:text-miku-400">
              CV01 · HATSUNE MIKU
            </p>
            <p className="leading-relaxed text-neutral-700 dark:text-neutral-300">
              이 프로젝트는 하츠네 미쿠와 보컬로이드 음악을 사랑하는 팬들을 위한 비영리 팬 프로젝트입니다.
              흩어져 있는 다양한 정보를 한곳에 모아 한국 팬들이 보다 쉽고 깊이 있게 보컬로이드 문화를 즐길 수 있도록 돕는 것을 목표로 하고 있습니다.
              앞으로의 활동 많은 기대 부탁드립니다.
            </p>
          </div>
        </section>

        {/* 기술 스택 */}
        <section>
          <SectionHeader word="Tech" title="기술 스택" />
          <p className="mb-8 text-neutral-500 dark:text-neutral-400">
            사용자 친화적인 인터페이스와 안정적인 정보 제공을 위해, 다음 기술들을 사용했습니다.
          </p>
          <ul className="flex flex-wrap gap-4 sm:gap-6">
            {techStack.map((tech) => (
              <li key={tech.name} className="flex flex-col items-center gap-2 text-center">
                <span
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl ${tech.tileClass}`}
                  aria-hidden
                >
                  {tech.icon}
                </span>
                <span className="text-sm text-neutral-500 dark:text-neutral-400">{tech.name}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 팀 소개 */}
        <section>
          <SectionHeader word="39Area" title="팀 소개" />
          <div className="mb-8 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <Image
              src="/about/39area_logo.png"
              alt="Team 39Area Logo"
              width={128}
              height={128}
              className="h-28 w-28 shrink-0 rounded-full border border-neutral-200 object-cover dark:border-neutral-800"
            />
            <div>
              <h3 className="mb-2 text-2xl font-bold text-neutral-900 dark:text-neutral-50">39AREA</h3>
              <p className="leading-relaxed text-neutral-600 dark:text-neutral-400">
                저희는 하츠네 미쿠와 보컬로이드를 사랑하는 마음으로 뭉친 팬들로 이루어진 팀입니다. 각자의 전문 분야에서 즐겁게 기여하며, 팬들에게 더 나은 경험을 제공하기
                위해 노력하고 있습니다.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {teamMembers.map((member, index) => {
              const color = characterColor(index);
              return (
                <article
                  key={member.name}
                  className="group relative overflow-hidden rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900"
                >
                  <span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-1"
                    style={{ backgroundColor: color }}
                  />
                  <div className="flex items-start justify-between">
                    <span
                      aria-hidden
                      className="text-3xl font-black tabular-nums"
                      style={{ color }}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="flex gap-1">
                      {member.socials.map((social) => (
                        <a
                          key={social.type}
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${member.name} 링크`}
                          className="group rounded-full p-2 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800"
                        >
                          {getSocialIcon(social.type)}
                        </a>
                      ))}
                    </div>
                  </div>

                  <Image
                    src={member.avatarUrl}
                    alt={member.name}
                    width={96}
                    height={96}
                    className="mt-4 h-24 w-24 rounded-full object-cover"
                    style={{ boxShadow: `0 0 0 3px ${color}` }}
                  />
                  <h4 className="mt-4 text-xl font-bold text-neutral-900 dark:text-neutral-50">{member.name}</h4>
                  <p
                    className="mt-2 inline-block rounded-full px-2.5 py-1 text-xs font-semibold text-neutral-700 dark:text-neutral-200"
                    style={{ backgroundColor: `${color}26` }}
                  >
                    {member.role}
                  </p>

                  <blockquote className="mt-4 flex gap-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                    <Quote size={14} className="mt-0.5 shrink-0" style={{ color }} aria-hidden />
                    <span>{member.description}</span>
                  </blockquote>

                  <ul className="mt-5 flex flex-wrap gap-1.5" aria-label={`${member.name} 태그`}>
                    {member.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-neutral-200 px-2 py-0.5 text-xs text-neutral-500 dark:border-neutral-700 dark:text-neutral-400"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>

        {/* 기여 및 피드백 */}
        <section>
          <SectionHeader word="Join" title="기여 및 피드백" />
          <p className="leading-relaxed text-neutral-600 dark:text-neutral-400">
            이 프로젝트는 오픈소스로 운영되며, 여러분의 참여를 언제나 환영합니다. 기능 제안, 버그 리포트, 디자인 개선 등 어떤 형태의 기여든 소중히
            생각하겠습니다.
          </p>
          <a
            href="mailto:contact@hatsunemiku.me"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-miku-400 px-5 py-2.5 text-sm font-bold text-[#04211e] transition-colors hover:bg-miku-300"
          >
            <Mail size={16} aria-hidden />
            피드백 보내기
          </a>
        </section>

        {/* Special Thanks: 크레딧 롤 */}
        <section>
          <SectionHeader word="Thanks" title="Special Thanks" />
          <ul className="divide-y divide-neutral-200 border-y border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
            {specialThanksList.map(({ name, contribution, links }, index) => (
              <li key={name} className="flex items-center gap-4 py-5 sm:gap-6">
                <span
                  aria-hidden
                  className="w-8 shrink-0 text-sm font-black tabular-nums"
                  style={{ color: characterColor(index) }}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-neutral-900 dark:text-neutral-50">{name}</h3>
                  <p className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400">{contribution}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {links?.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${name} 링크`}
                      className="group rounded-full p-2 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                      {getSocialIcon(link.type)}
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
