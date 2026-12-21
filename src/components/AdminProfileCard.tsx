import { motion } from 'motion/react';
import { Clapperboard, Crown, ExternalLink, Film, Flame, Music, Shield, Sparkles, User } from 'lucide-react';
import type { AdminProfile } from '../data/dreamDiaryData';
import { AnimatedProfileFrame, resolveProfileFrameVariant } from './AnimatedProfileFrame';
import { TiltCard } from './TiltCard';
import { ButterflySvg } from './ButterflySvg';

interface AdminProfileCardProps {
  admin: AdminProfile;
  index?: number;
  onInteractiveHover?: () => void;
}

const LEAD_CONIC =
  'conic-gradient(from var(--glow-angle), rgba(72,229,255,0.14) 0deg, rgba(255,234,170,0.92) 48deg, rgba(72,229,255,0.82) 128deg, rgba(157,107,255,0.72) 216deg, rgba(7,85,217,0.1) 288deg, rgba(72,229,255,0.14) 360deg)';

const MEMBER_CONIC =
  'conic-gradient(from var(--glow-angle), rgba(10,132,255,0.12) 0deg, rgba(168,244,255,0.88) 48deg, rgba(72,229,255,0.74) 120deg, rgba(157,107,255,0.68) 210deg, rgba(7,85,217,0.08) 290deg, rgba(10,132,255,0.12) 360deg)';

const KPOP_CONIC =
  'conic-gradient(from var(--glow-angle), rgba(157,107,255,0.16) 0deg, rgba(255,138,214,0.92) 52deg, rgba(209,139,255,0.85) 136deg, rgba(72,229,255,0.72) 224deg, rgba(7,85,217,0.1) 296deg, rgba(157,107,255,0.16) 360deg)';

const DRAMAFLIX_CONIC =
  'conic-gradient(from var(--glow-angle), rgba(89,155,255,0.14) 0deg, rgba(196,228,255,0.92) 50deg, rgba(89,155,255,0.84) 132deg, rgba(141,107,255,0.76) 220deg, rgba(7,85,217,0.1) 294deg, rgba(89,155,255,0.14) 360deg)';

const ANIME_CONIC =
  'conic-gradient(from var(--glow-angle), rgba(124,198,255,0.16) 0deg, rgba(222,196,255,0.94) 50deg, rgba(124,198,255,0.88) 134deg, rgba(182,139,255,0.8) 222deg, rgba(7,85,217,0.1) 294deg, rgba(124,198,255,0.16) 360deg)';

const COMMUNITY_MEMBER_CONIC =
  'conic-gradient(from var(--glow-angle), rgba(44,242,220,0.14) 0deg, rgba(190,255,248,0.9) 50deg, rgba(44,242,220,0.8) 134deg, rgba(0,168,255,0.74) 222deg, rgba(7,85,217,0.08) 294deg, rgba(44,242,220,0.14) 360deg)';

/** Subtle hover-illuminated magical sparkles parked strictly outside the photo area */
const HOVER_MOTES_CARD = [
  { left: '10%', top: '9%', size: 4, color: '#FFD466', delay: '0ms' },
  { left: '90%', top: '11%', size: 4.5, color: '#48E5FF', delay: '80ms' },
  { left: '8%', top: '54%', size: 3.5, color: '#C8B0FF', delay: '130ms' },
  { left: '92%', top: '58%', size: 3.5, color: '#FFD466', delay: '160ms' },
  { left: '14%', top: '86%', size: 4, color: '#48E5FF', delay: '110ms' },
  { left: '86%', top: '87%', size: 4, color: '#C8B0FF', delay: '190ms' },
];

function FacebookMark({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47H15.2c-1.24 0-1.63.77-1.63 1.56v1.9h2.77l-.44 2.91h-2.33V22C18.34 21.24 22 17.08 22 12.06Z" />
    </svg>
  );
}

function AdminPhotoFrame({
  admin,
  isLead,
}: {
  admin: AdminProfile;
  isLead: boolean;
}) {
  const hasPhoto = Boolean(admin.photo && admin.photo.trim().length > 0);
  const objPosClass = admin.photoPosition || 'object-center';
  const frameVariant = resolveProfileFrameVariant(admin);

  return (
    <AnimatedProfileFrame
      variant={frameVariant}
      sizeVariant={isLead ? 'lead' : 'standard'}
    >
      {hasPhoto ? (
        <img
          src={admin.photo}
          alt={`${admin.name} — ${admin.role} of Dream Diary`}
          loading="lazy"
          decoding="async"
          className={`block w-full h-full object-cover ${objPosClass}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2.5 text-[#7CAAD8] bg-[radial-gradient(circle_at_50%_38%,rgba(14,42,110,0.65)_0%,rgba(3,11,34,0.96)_72%)]">
          <User className="w-12 h-12 opacity-65" strokeWidth={1.3} />
          <span className="text-[11px] font-medium tracking-[0.16em] uppercase opacity-75">
            Photo Coming Soon
          </span>
        </div>
      )}
    </AnimatedProfileFrame>
  );
}

export function AdminProfileCard({
  admin,
  index = 0,
  onInteractiveHover,
}: AdminProfileCardProps) {
  const isLead = Boolean(admin.isLead);
  const isKpop = !isLead && admin.sectorKey === 'kpop';
  const isDramaflix = !isLead && admin.sectorKey === 'dramaflix';
  const isAnime = !isLead && admin.sectorKey === 'anime';
  const isMember = !isLead && admin.category === 'member';
  const isBengaliName = /[\u0980-\u09FF]/.test(admin.name);
  const motes = isLead
    ? HOVER_MOTES_CARD
    : HOVER_MOTES_CARD.slice(0, 4).map((m, i) => ({
        ...m,
        color: isKpop
          ? i % 2 === 0
            ? '#FF7AC6'
            : '#D18BFF'
          : isDramaflix
            ? i % 2 === 0
              ? '#599BFF'
              : '#A594FF'
            : isAnime
              ? i % 2 === 0
                ? '#7CC6FF'
                : '#D4A8FF'
              : isMember
                ? i % 2 === 0
                  ? '#2CF2DC'
                  : '#48E5FF'
                : i % 2 === 0
                  ? '#48E5FF'
                  : '#C8B0FF',
      }));

  return (
    <motion.article
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: 0.65,
        delay: (index % 3) * 0.09,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="relative flex w-full min-w-0"
    >
      {/* Delicate perched butterfly accent for Main Admin showcase cards */}
      {isLead && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-4 scale-[0.62] sm:scale-100 sm:-top-7 z-20 ${
            index % 2 === 0
              ? 'left-2 origin-top-left sm:-left-4 animate-float-a'
              : 'right-2 origin-top-right sm:-right-4 animate-float-b'
          }`}
        >
          <ButterflySvg
            size={38}
            variant={index % 2 === 0 ? 'gold' : 'aurora'}
            flapDuration={index % 2 === 0 ? '0.86s' : '0.92s'}
            className={index % 2 === 0 ? '-rotate-12' : 'rotate-12'}
          />
        </div>
      )}

      {/* Entire profile card (photo, name, role, and VIEW PROFILE button) is cleanly clickable */}
      <a
        href={admin.facebookUrl}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={onInteractiveHover}
        aria-label={`Open ${admin.name} (${admin.role}) Facebook profile in a new tab`}
        className="flex flex-1 min-w-0 rounded-2xl sm:rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#48E5FF]/85 focus-visible:ring-offset-2 focus-visible:ring-offset-[#020B25]"
      >
        <TiltCard
          maxTilt={isLead ? 5.5 : 6}
          glowColor={
            isKpop
              ? 'rgba(209, 139, 255, 0.28)'
              : isDramaflix
                ? 'rgba(89, 155, 255, 0.28)'
                : isAnime
                  ? 'rgba(124, 198, 255, 0.28)'
                  : isMember
                    ? 'rgba(44, 242, 220, 0.24)'
                    : 'rgba(72, 229, 255, 0.24)'
          }
          borderColor={
            isLead
              ? 'rgba(255, 222, 138, 0.5)'
              : isKpop
                ? 'rgba(218, 148, 255, 0.54)'
                : isDramaflix
                  ? 'rgba(130, 186, 255, 0.54)'
                  : isAnime
                    ? 'rgba(148, 210, 255, 0.56)'
                    : isMember
                      ? 'rgba(78, 244, 226, 0.48)'
                      : 'rgba(116, 226, 255, 0.46)'
          }
          conicGradient={
            isLead
              ? LEAD_CONIC
              : isKpop
                ? KPOP_CONIC
                : isDramaflix
                  ? DRAMAFLIX_CONIC
                  : isAnime
                    ? ANIME_CONIC
                    : isMember
                      ? COMMUNITY_MEMBER_CONIC
                      : MEMBER_CONIC
          }
          className={`group dream-glass flex-1 min-w-0 overflow-hidden flex flex-col justify-between items-center text-center cursor-pointer ${
            isLead ? 'rounded-2xl sm:rounded-3xl px-4 py-5 sm:px-6 sm:py-8' : 'rounded-2xl px-4 py-5 sm:px-6 sm:py-8'
          }`}
        >
          {/* Controlled corner ambient lighting behind edges (keeps portrait completely clear) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -top-20 -right-20 w-52 h-52 rounded-full opacity-22 group-hover:opacity-46 transition-opacity duration-400 ${
              isKpop
                ? 'bg-[radial-gradient(circle,rgba(255,122,198,0.58)_0%,transparent_72%)]'
                : isDramaflix
                  ? 'bg-[radial-gradient(circle,rgba(89,155,255,0.6)_0%,transparent_72%)]'
                  : isAnime
                    ? 'bg-[radial-gradient(circle,rgba(124,198,255,0.62)_0%,transparent_72%)]'
                    : isMember
                      ? 'bg-[radial-gradient(circle,rgba(44,242,220,0.56)_0%,transparent_72%)]'
                      : 'bg-[radial-gradient(circle,rgba(72,229,255,0.62)_0%,transparent_72%)]'
            }`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -bottom-22 -left-20 w-52 h-52 rounded-full opacity-18 group-hover:opacity-40 transition-opacity duration-400 ${
              isKpop
                ? 'bg-[radial-gradient(circle,rgba(209,139,255,0.62)_0%,transparent_72%)]'
                : isDramaflix
                  ? 'bg-[radial-gradient(circle,rgba(141,107,255,0.62)_0%,transparent_72%)]'
                  : isAnime
                    ? 'bg-[radial-gradient(circle,rgba(182,139,255,0.64)_0%,transparent_72%)]'
                    : isMember
                      ? 'bg-[radial-gradient(circle,rgba(0,168,255,0.56)_0%,transparent_72%)]'
                      : 'bg-[radial-gradient(circle,rgba(157,107,255,0.62)_0%,transparent_72%)]'
            }`}
          />
          {isLead && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 right-4 w-44 h-44 rounded-full opacity-16 group-hover:opacity-36 transition-opacity duration-400 bg-[radial-gradient(circle,rgba(255,212,102,0.52)_0%,transparent_72%)]"
            />
          )}

          {/* Subtle cinema-inspired filmstrip & clapper accents strictly along card outer corners for DRAMAFLIX */}
          {isDramaflix && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-3.5 left-3.5 flex flex-col gap-1.5 opacity-35 group-hover:opacity-75 transition-opacity duration-300"
              >
                <span className="w-2 h-1 rounded-[1px] bg-[#98C8FF]" />
                <span className="w-2 h-1 rounded-[1px] bg-[#8D6BFF]" />
                <span className="w-2 h-1 rounded-[1px] bg-[#98C8FF]" />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-3 right-3 text-[#98C8FF]/45 group-hover:text-[#BFE0FF]/80 transition-colors duration-300"
              >
                <Clapperboard className="w-4 h-4" strokeWidth={1.6} />
              </div>
            </>
          )}

          {/* Subtle anime-inspired starlight glint & sakura petal accents strictly along outer corners for ANIME */}
          {isAnime && (
            <>
              <svg
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute top-3 left-3 w-4 h-4 opacity-45 group-hover:opacity-85 transition-opacity duration-300"
              >
                <path
                  d="M10 1 L11.8 8.2 L19 10 L11.8 11.8 L10 19 L8.2 11.8 L1 10 L8.2 8.2 Z"
                  fill="#7CC6FF"
                />
              </svg>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute top-3 right-3 w-4 h-4 opacity-45 group-hover:opacity-85 transition-opacity duration-300"
              >
                <path
                  d="M12 2 C14.2 5.4 14.2 8.5 12 10.5 C9.8 8.5 9.8 5.4 12 2 Z M21.5 9 C18.5 11.8 15.4 12.2 13.2 10.8 C14.8 8.5 17.8 7.5 21.5 9 Z M18 20 C14.8 17.8 13.4 15 13.8 12.4 C16.4 13.1 18.4 15.8 18 20 Z M6 20 C5.6 15.8 7.6 13.1 10.2 12.4 C10.6 15 9.2 17.8 6 20 Z M2.5 9 C6.2 7.5 9.2 8.5 10.8 10.8 C8.6 12.2 5.5 11.8 2.5 9 Z"
                  fill="#D4A8FF"
                />
                <circle cx="12" cy="11.5" r="1.4" fill="#7CC6FF" />
              </svg>
            </>
          )}

          {/* Small hover-activated magical sparkles along card outer perimeter */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {motes.map((m, i) => (
              <span
                key={i}
                className="absolute rounded-full opacity-0 translate-y-2 group-hover:opacity-80 group-hover:-translate-y-1.5 transition-all duration-500 ease-out"
                style={{
                  left: m.left,
                  top: m.top,
                  width: `${m.size}px`,
                  height: `${m.size}px`,
                  backgroundColor: m.color,
                  boxShadow: `0 0 10px ${m.color}`,
                  transitionDelay: m.delay,
                }}
              />
            ))}
          </div>

          {/* Photo prominently above Name, with official Role directly beneath Name */}
          <div className="relative z-10 w-full flex flex-col items-center">
            <AdminPhotoFrame admin={admin} isLead={isLead} />

            <h3
              className={`mt-4 sm:mt-6 font-extrabold leading-tight text-balance ${
                isBengaliName ? 'font-bn tracking-normal' : 'font-display tracking-[0.03em]'
              } ${
                isLead ? 'text-[1.28rem] sm:text-[1.72rem]' : 'text-[1.12rem] sm:text-[1.35rem]'
              }`}
            >
              <span
                className={`relative inline-block text-[#F5FAFF] transition-colors duration-300 ${
                  isKpop
                    ? 'group-hover:text-[#F8C8FF]'
                    : isDramaflix
                      ? 'group-hover:text-[#B8DEFF]'
                      : isAnime
                        ? 'group-hover:text-[#BCE6FF]'
                        : isMember
                          ? 'group-hover:text-[#96FFF3]'
                          : 'group-hover:text-[#86F1FF]'
                }`}
                style={{
                  textShadow: isKpop
                    ? '0 2px 12px rgba(1, 5, 20, 0.86), 0 0 22px rgba(209, 139, 255, 0.34)'
                    : isDramaflix
                      ? '0 2px 12px rgba(1, 5, 20, 0.86), 0 0 22px rgba(89, 155, 255, 0.34)'
                      : isAnime
                        ? '0 2px 12px rgba(1, 5, 20, 0.86), 0 0 22px rgba(124, 198, 255, 0.36)'
                        : isMember
                          ? '0 2px 12px rgba(1, 5, 20, 0.86), 0 0 20px rgba(44, 242, 220, 0.3)'
                          : '0 2px 12px rgba(1, 5, 20, 0.86), 0 0 20px rgba(72, 229, 255, 0.24)',
                }}
              >
                <span>{admin.name}</span>
                <span
                  aria-hidden="true"
                  className={`block mt-1 w-full rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center ${
                    isLead
                      ? 'h-[2px] bg-gradient-to-r from-[#48E5FF] via-[#FFD466] to-[#9D6BFF]'
                      : isKpop
                        ? 'h-[1.5px] bg-gradient-to-r from-[#FF7AC6] via-[#D18BFF] to-[#48E5FF]'
                        : isDramaflix
                          ? 'h-[1.5px] bg-gradient-to-r from-[#98C8FF] via-[#599BFF] to-[#8D6BFF]'
                          : isAnime
                            ? 'h-[1.5px] bg-gradient-to-r from-[#7CC6FF] via-[#B68BFF] to-[#F2B8FF]'
                            : isMember
                              ? 'h-[1.5px] bg-gradient-to-r from-[#2CF2DC] to-[#00A8FF]'
                              : 'h-[1.5px] bg-gradient-to-r from-[#48E5FF] to-[#9D6BFF]'
                  }`}
                />
              </span>
            </h3>

            {!admin.hideRoleBadge && (
              <p
                className={`mt-1.5 sm:mt-2.5 inline-flex items-center gap-1.5 font-bold tracking-[0.14em] sm:tracking-[0.18em] uppercase ${
                  admin.displayRole === 'ADMIN'
                    ? 'text-[10.5px] sm:text-xs text-[#8CEBFF]'
                    : isLead
                      ? 'text-[10.5px] sm:text-xs text-[#FFE08A]'
                      : isKpop
                        ? 'text-[10px] sm:text-[11px] text-[#F1BEFF]'
                        : isDramaflix
                          ? 'text-[10px] sm:text-[11px] text-[#B0D6FF]'
                          : isAnime
                            ? 'text-[10px] sm:text-[11px] text-[#C8E4FF]'
                            : isMember
                              ? 'text-[10px] sm:text-[11px] text-[#98FFF3]'
                              : 'text-[10px] sm:text-[11px] text-[#8CEBFF]'
                }`}
              >
                {admin.displayRole === 'ADMIN' ? (
                  <Shield className="w-3.5 h-3.5 text-[#48E5FF] shrink-0" />
                ) : isLead ? (
                  <Crown className="w-3.5 h-3.5 text-[#FFD466] shrink-0" />
                ) : isKpop ? (
                  <Music className="w-3.5 h-3.5 text-[#FF8AD6] shrink-0" />
                ) : isDramaflix ? (
                  <Film className="w-3.5 h-3.5 text-[#7CB4FF] shrink-0" />
                ) : isAnime ? (
                  <Flame className="w-3.5 h-3.5 text-[#7CC6FF] shrink-0" />
                ) : isMember ? (
                  <Sparkles className="w-3 h-3 text-[#2CF2DC] shrink-0" />
                ) : (
                  <Shield className="w-3 h-3 text-[#48E5FF] shrink-0" />
                )}
                <span>{admin.displayRole ?? admin.role}</span>
              </p>
            )}

            {admin.responsibilities && admin.responsibilities.length > 0 && (
              <ul
                aria-label={`${admin.name} responsibilities`}
                className={`${
                  admin.hideRoleBadge ? 'mt-3 sm:mt-4' : 'mt-2.5 sm:mt-3'
                } flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 max-w-[290px] mx-auto`}
              >
                {admin.responsibilities.map((item) => (
                  <li
                    key={item}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] sm:text-[10.5px] font-semibold tracking-[0.05em] text-[#E8F5FF] bg-[linear-gradient(135deg,rgba(12,38,98,0.68),rgba(24,52,118,0.52))] border border-[#FFE08A]/30 shadow-[inset_0_1px_0_rgba(255,244,200,0.2)]"
                  >
                    <span
                      aria-hidden="true"
                      className="w-1 h-1 rounded-full bg-[#FFD466] shadow-[0_0_6px_rgba(255,212,102,0.85)] shrink-0"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Dual-tone hairline & Glossy Facebook Profile CTA */}
          <div
            className="relative z-10 w-full mt-5 pt-4 sm:mt-7 sm:pt-5"
            style={{
              borderTop: '1px solid transparent',
              borderImage: isLead
                ? 'linear-gradient(90deg, transparent, rgba(72,229,255,0.42), rgba(255,212,102,0.52), rgba(157,107,255,0.38), transparent) 1'
                : isKpop
                  ? 'linear-gradient(90deg, transparent, rgba(255,122,198,0.46), rgba(209,139,255,0.52), rgba(72,229,255,0.34), transparent) 1'
                  : isDramaflix
                    ? 'linear-gradient(90deg, transparent, rgba(168,212,255,0.44), rgba(89,155,255,0.52), rgba(141,107,255,0.42), transparent) 1'
                    : isAnime
                      ? 'linear-gradient(90deg, transparent, rgba(124,198,255,0.48), rgba(182,139,255,0.52), rgba(242,184,255,0.38), transparent) 1'
                      : isMember
                        ? 'linear-gradient(90deg, transparent, rgba(44,242,220,0.44), rgba(0,168,255,0.44), transparent) 1'
                        : 'linear-gradient(90deg, transparent, rgba(72,229,255,0.38), rgba(157,107,255,0.4), transparent) 1',
            }}
          >
            <span
              className={`inline-flex items-center justify-center gap-2 sm:gap-2.5 w-full px-5 sm:px-6 py-2.5 sm:py-3.5 text-[11px] sm:text-xs font-bold tracking-[0.11em] sm:tracking-[0.13em] text-[#F5FAFF] whitespace-nowrap shrink-0 ${
                isLead ? 'dream-btn-primary rounded-full' : 'sector-cta-btn rounded-xl'
              }`}
              style={
                isLead
                  ? {
                      background:
                        'linear-gradient(122deg, rgba(6, 76, 206, 0.94) 0%, rgba(16, 138, 236, 0.88) 54%, rgba(232, 180, 58, 0.78) 100%)',
                      borderColor: 'rgba(255, 228, 152, 0.65)',
                      boxShadow:
                        'inset 0 1.5px 0 rgba(255,249,228,0.7), inset 0 -2.5px 6px rgba(8,22,68,0.52), 0 3px 0 rgba(8,26,82,0.92), 0 14px 30px -8px rgba(72, 229, 255, 0.5)',
                    }
                  : isKpop
                    ? {
                        background:
                          'linear-gradient(122deg, rgba(16, 74, 210, 0.92) 0%, rgba(132, 76, 242, 0.88) 54%, rgba(226, 98, 182, 0.8) 100%)',
                        border: '1px solid rgba(232, 166, 255, 0.56)',
                        boxShadow:
                          'inset 0 1.5px 0 rgba(255,236,252,0.65), inset 0 -2.5px 6px rgba(24,10,64,0.54), 0 3px 0 rgba(16,18,74,0.92), 0 12px 28px -8px rgba(209, 139, 255, 0.52)',
                      }
                    : isDramaflix
                      ? {
                          background:
                            'linear-gradient(122deg, rgba(10, 62, 192, 0.94) 0%, rgba(42, 112, 238, 0.88) 54%, rgba(124, 96, 246, 0.8) 100%)',
                          border: '1px solid rgba(152, 200, 255, 0.56)',
                          boxShadow:
                            'inset 0 1.5px 0 rgba(235,246,255,0.65), inset 0 -2.5px 6px rgba(6,16,64,0.54), 0 3px 0 rgba(6,22,82,0.92), 0 12px 28px -8px rgba(89, 155, 255, 0.52)',
                        }
                      : isAnime
                        ? {
                            background:
                              'linear-gradient(122deg, rgba(8, 74, 208, 0.94) 0%, rgba(56, 136, 248, 0.88) 52%, rgba(154, 108, 248, 0.82) 100%)',
                            border: '1px solid rgba(176, 214, 255, 0.58)',
                            boxShadow:
                              'inset 0 1.5px 0 rgba(238,248,255,0.68), inset 0 -2.5px 6px rgba(10,16,68,0.54), 0 3px 0 rgba(8,22,82,0.92), 0 12px 28px -8px rgba(124, 198, 255, 0.52)',
                          }
                        : isMember
                          ? {
                              background:
                                'linear-gradient(122deg, rgba(6, 78, 196, 0.92) 0%, rgba(14, 148, 224, 0.86) 54%, rgba(36, 210, 194, 0.78) 100%)',
                              border: '1px solid rgba(114, 248, 234, 0.54)',
                              boxShadow:
                                'inset 0 1.5px 0 rgba(232,255,252,0.64), inset 0 -2.5px 6px rgba(4,22,64,0.52), 0 3px 0 rgba(4,24,78,0.92), 0 12px 26px -8px rgba(44, 242, 220, 0.46)',
                            }
                          : {
                              background:
                                'linear-gradient(122deg, rgba(6, 72, 204, 0.92) 0%, rgba(18, 128, 248, 0.86) 54%, rgba(124, 92, 255, 0.76) 100%)',
                              border: '1px solid rgba(116, 228, 255, 0.5)',
                              boxShadow:
                                'inset 0 1.5px 0 rgba(235,252,255,0.62), inset 0 -2.5px 6px rgba(4,16,66,0.52), 0 3px 0 rgba(4,22,82,0.92), 0 12px 26px -8px rgba(72, 229, 255, 0.48)',
                            }
              }
            >
              <FacebookMark className="w-4 h-4 text-[#FFF7DC] shrink-0" />
              <span>VIEW PROFILE</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </TiltCard>
      </a>
    </motion.article>
  );
}
