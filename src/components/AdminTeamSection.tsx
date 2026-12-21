import { motion } from 'motion/react';
import { ADMIN_TEAM, MEMBER_TEAM, MODERATOR_TEAM } from '../data/dreamDiaryData';
import { AdminProfileCard } from './AdminProfileCard';
import { ButterflySvg } from './ButterflySvg';
import { SectionStarfieldOverlay, StarSpark } from './CelestialOrnaments';
import { FloatingPetalsTrail } from './RomanticDecorations';

interface AdminTeamSectionProps {
  onInteractiveHover?: () => void;
}

const AMBIENT_PARTICLES = [
  { left: '6%', top: '20%', size: 2.8, color: '#48E5FF', opacity: 0.65, delay: '0.2s' },
  { left: '12%', top: '70%', size: 3.4, color: '#FFD466', opacity: 0.7, delay: '1.1s' },
  { left: '20%', top: '34%', size: 2.4, color: '#C8B0FF', opacity: 0.55, delay: '2.0s' },
  { left: '82%', top: '24%', size: 3.0, color: '#FFD466', opacity: 0.65, delay: '0.7s' },
  { left: '91%', top: '62%', size: 3.2, color: '#48E5FF', opacity: 0.62, delay: '1.6s' },
  { left: '86%', top: '82%', size: 2.6, color: '#FF9AD8', opacity: 0.55, delay: '2.4s' },
];

export function AdminTeamSection({ onInteractiveHover }: AdminTeamSectionProps) {
  const leadAdmins = ADMIN_TEAM.filter((member) => member.isLead);
  const memberAdmins = ADMIN_TEAM.filter((member) => !member.isLead);

  const isCenteredLeadFlex =
    leadAdmins.length !== 1 && leadAdmins.length !== 2 && leadAdmins.length !== 4;

  const leadGridClass =
    leadAdmins.length === 1
      ? 'grid grid-cols-1 max-w-[420px] mx-auto'
      : leadAdmins.length === 2 || leadAdmins.length === 4
        ? 'grid grid-cols-1 sm:grid-cols-2 max-w-[860px] mx-auto'
        : 'flex flex-wrap justify-center items-stretch';

  const memberGridClass =
    memberAdmins.length === 1
      ? 'grid-cols-1 max-w-[360px] mx-auto'
      : memberAdmins.length === 2 || memberAdmins.length === 4
        ? 'grid-cols-1 sm:grid-cols-2 max-w-[760px] mx-auto'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  const moderatorGridClass =
    MODERATOR_TEAM.length === 1
      ? 'grid-cols-1 max-w-[360px] mx-auto'
      : MODERATOR_TEAM.length === 2 || MODERATOR_TEAM.length === 4
        ? 'grid-cols-1 sm:grid-cols-2 max-w-[760px] mx-auto'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  const communityMemberGridClass =
    MEMBER_TEAM.length === 1
      ? 'grid-cols-1 max-w-[360px] mx-auto'
      : MEMBER_TEAM.length === 2 || MEMBER_TEAM.length === 4
        ? 'grid-cols-1 sm:grid-cols-2 max-w-[760px] mx-auto'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <section
      id="admins"
      aria-labelledby="admins-heading"
      className="relative z-10 py-16 sm:py-32 px-4 sm:px-8 scroll-mt-16 overflow-x-clip"
    >
      <SectionStarfieldOverlay variant="admins" />

      {/* Subtle deep-blue, cyan & violet atmospheric edge luminescence (calm behind cards) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-36 top-1/4 w-[22rem] sm:w-[28rem] h-[22rem] sm:h-[28rem] rounded-full bg-[radial-gradient(circle,rgba(0,168,255,0.18)_0%,transparent_70%)]" />
        <div className="absolute -right-36 top-1/3 w-[22rem] sm:w-[28rem] h-[22rem] sm:h-[28rem] rounded-full bg-[radial-gradient(circle,rgba(157,107,255,0.18)_0%,transparent_70%)]" />
        <div className="absolute left-1/2 -translate-x-1/2 bottom-4 w-[24rem] sm:w-[36rem] h-[14rem] sm:h-[18rem] rounded-full bg-[radial-gradient(circle,rgba(255,212,102,0.09)_0%,transparent_72%)]" />

        {/* Twinkling ambient starlight particles framed along outer viewport edges */}
        {AMBIENT_PARTICLES.map((pt, idx) => (
          <span
            key={idx}
            className="block absolute rounded-full scale-75 sm:scale-100 animate-star-twinkle-slow"
            style={{
              left: pt.left,
              top: pt.top,
              width: `${pt.size}px`,
              height: `${pt.size}px`,
              backgroundColor: pt.color,
              opacity: pt.opacity,
              animationDelay: pt.delay,
              boxShadow: `0 0 11px ${pt.color}`,
            }}
          />
        ))}
      </div>

      <div className="max-w-[1200px] mx-auto relative">
        {/* Decorative floating butterflies flanking the outer edges */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 left-0.5 scale-[0.52] origin-top-left lg:scale-100 lg:top-10 lg:left-2 z-20 animate-float-a opacity-75 lg:opacity-80"
        >
          <ButterflySvg size={44} variant="cyan" flapDuration="0.88s" className="-rotate-12" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-5 right-0.5 scale-[0.54] origin-bottom-right lg:scale-100 lg:bottom-4 lg:right-2 z-20 animate-float-b opacity-75"
        >
          <ButterflySvg size={38} variant="violet" flapDuration="0.96s" className="rotate-12" />
        </div>

        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.22 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-9 sm:mb-16"
        >
          <p className="inline-flex items-center gap-2 sm:gap-2.5 text-[11px] sm:text-xs font-medium tracking-[0.18em] sm:tracking-[0.22em] text-[#98E2FF] mb-2.5 sm:mb-3 tabular-nums">
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="w-2.5 h-2.5">
              <path
                d="M8 0.5 L9.8 6.2 L15.5 8 L9.8 9.8 L8 15.5 L6.2 9.8 L0.5 8 L6.2 6.2 Z"
                fill="#FFD466"
              />
            </svg>
            <span>02 &middot; Admin Team</span>
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="w-2.5 h-2.5">
              <path
                d="M8 0.5 L9.8 6.2 L15.5 8 L9.8 9.8 L8 15.5 L6.2 9.8 L0.5 8 L6.2 6.2 Z"
                fill="#FFD466"
              />
            </svg>
          </p>

          <h2
            id="admins-heading"
            className="font-display font-extrabold text-[clamp(1.42rem,6vw,1.85rem)] sm:text-[clamp(1.9rem,4vw,3.15rem)] tracking-[0.05em] sm:tracking-[0.06em] dream-heading-gradient text-balance"
          >
            MEET OUR ADMINS
          </h2>

          <p className="font-serif-poetic italic text-[1.12rem] sm:text-2xl text-[#D4ECFF] mt-2 sm:mt-3 max-w-2xl mx-auto text-balance">
            &ldquo;The People Behind Our Dream World.&rdquo;
          </p>

          <div aria-hidden="true" className="section-celestial-divider mx-auto mt-4 sm:mt-6" />
        </motion.div>

        {/* Prominent Lead / Main Admin Showcase */}
        {leadAdmins.length > 0 && (
          <div className={`gap-5 sm:gap-7 lg:gap-8 ${leadGridClass}`}>
            {leadAdmins.map((admin, idx) => (
              <div
                key={admin.id}
                className={
                  isCenteredLeadFlex
                    ? 'flex w-full sm:w-[calc(50%-14px)] lg:w-[calc(33.3333%-22px)]'
                    : 'flex'
                }
              >
                <AdminProfileCard
                  admin={admin}
                  index={idx}
                  onInteractiveHover={onInteractiveHover}
                />
              </div>
            ))}
          </div>
        )}

        {/* Auto-expanding Responsive Grid for Sector Admins & Leaders (distinct from Main Admins) */}
        {memberAdmins.length > 0 && (
          <div className={leadAdmins.length > 0 ? 'mt-12 sm:mt-16' : ''}>
            {leadAdmins.length > 0 && (
              <div className="flex items-center justify-center gap-3 sm:gap-4 max-w-[700px] mx-auto mb-6 sm:mb-9">
                <span
                  aria-hidden="true"
                  className="h-px flex-1 bg-gradient-to-r from-transparent via-[#9D6BFF]/55 to-[#D18BFF]/75 shadow-[0_0_8px_rgba(209,139,255,0.35)]"
                />
                <p className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold tracking-[0.2em] sm:tracking-[0.24em] uppercase text-[#E4CCFF] whitespace-nowrap drop-shadow-[0_0_12px_rgba(209,139,255,0.4)]">
                  <StarSpark className="w-3 h-3 animate-star-twinkle-slow" color="#D18BFF" glowColor="rgba(209,139,255,0.7)" />
                  <span>Sector Admins &amp; Leaders</span>
                  <StarSpark className="w-3 h-3 animate-star-twinkle-slow" color="#48E5FF" glowColor="rgba(72,229,255,0.7)" />
                </p>
                <span
                  aria-hidden="true"
                  className="h-px flex-1 bg-gradient-to-l from-transparent via-[#48E5FF]/55 to-[#D18BFF]/75 shadow-[0_0_8px_rgba(72,229,255,0.35)]"
                />
              </div>
            )}

            <div className={`grid gap-4 sm:gap-6 lg:gap-7 ${memberGridClass}`}>
              {memberAdmins.map((admin, idx) => (
                <AdminProfileCard
                  key={admin.id}
                  admin={admin}
                  index={idx}
                  onInteractiveHover={onInteractiveHover}
                />
              ))}
            </div>
          </div>
        )}

        {/* Dedicated Moderator Team Section (strictly separate from Admins) */}
        {MODERATOR_TEAM.length > 0 && (
          <div
            id="moderators"
            aria-labelledby="moderators-heading"
            className="relative mt-12 sm:mt-16 scroll-mt-20"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none hidden xl:block absolute -left-24 top-16 w-[84px] h-[200px] opacity-65 z-10"
            >
              <FloatingPetalsTrail className="w-full h-full" />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:block absolute -top-2 left-2 z-20 animate-float-c opacity-75"
            >
              <ButterflySvg size={32} variant="aurora" flapDuration="0.9s" className="-rotate-12" />
            </div>
            <div className="flex items-center justify-center gap-3 sm:gap-4 max-w-[700px] mx-auto mb-6 sm:mb-9">
              <span
                aria-hidden="true"
                className="h-px flex-1 bg-gradient-to-r from-transparent via-[#599BFF]/55 to-[#8D6BFF]/75 shadow-[0_0_8px_rgba(89,155,255,0.35)]"
              />
              <h3
                id="moderators-heading"
                className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold tracking-[0.2em] sm:tracking-[0.24em] uppercase text-[#C7E0FF] whitespace-nowrap drop-shadow-[0_0_12px_rgba(89,155,255,0.4)]"
              >
                <StarSpark className="w-3 h-3 animate-star-twinkle-slow" color="#599BFF" glowColor="rgba(89,155,255,0.75)" />
                <span>Moderators</span>
                <StarSpark className="w-3 h-3 animate-star-twinkle-slow" color="#8D6BFF" glowColor="rgba(141,107,255,0.75)" />
              </h3>
              <span
                aria-hidden="true"
                className="h-px flex-1 bg-gradient-to-l from-transparent via-[#599BFF]/55 to-[#8D6BFF]/75 shadow-[0_0_8px_rgba(141,107,255,0.35)]"
              />
            </div>

            <div className={`grid gap-4 sm:gap-6 lg:gap-7 ${moderatorGridClass}`}>
              {MODERATOR_TEAM.map((moderator, idx) => (
                <AdminProfileCard
                  key={moderator.id}
                  admin={moderator}
                  index={idx}
                  onInteractiveHover={onInteractiveHover}
                />
              ))}
            </div>
          </div>
        )}

        {/* Dedicated Community Members Section (distinct from Admins & Moderators) */}
        {MEMBER_TEAM.length > 0 && (
          <div
            id="members"
            aria-labelledby="members-heading"
            className="relative mt-12 sm:mt-16 scroll-mt-20"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none hidden xl:block absolute -right-24 top-10 w-[84px] h-[200px] opacity-65 z-10 -scale-x-100"
            >
              <FloatingPetalsTrail className="w-full h-full" />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:block absolute -top-2 right-2 z-20 animate-float-a opacity-75"
            >
              <ButterflySvg size={30} variant="gold" flapDuration="0.86s" className="rotate-12" />
            </div>
            <div className="flex items-center justify-center gap-3 sm:gap-4 max-w-[700px] mx-auto mb-6 sm:mb-9">
              <span
                aria-hidden="true"
                className="h-px flex-1 bg-gradient-to-r from-transparent via-[#2CF2DC]/55 to-[#FF9CD8]/70 shadow-[0_0_8px_rgba(44,242,220,0.3)]"
              />
              <h3
                id="members-heading"
                className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold tracking-[0.2em] sm:tracking-[0.24em] uppercase text-[#C4FFF6] whitespace-nowrap drop-shadow-[0_0_12px_rgba(44,242,220,0.38)]"
              >
                <StarSpark className="w-3 h-3 animate-star-twinkle-slow" color="#2CF2DC" glowColor="rgba(44,242,220,0.75)" />
                <span>Members</span>
                <StarSpark className="w-3 h-3 animate-star-twinkle-slow" color="#FF9CD8" glowColor="rgba(255,156,216,0.75)" />
              </h3>
              <span
                aria-hidden="true"
                className="h-px flex-1 bg-gradient-to-l from-transparent via-[#2CF2DC]/55 to-[#FF9CD8]/70 shadow-[0_0_8px_rgba(255,156,216,0.3)]"
              />
            </div>

            <div className={`grid gap-4 sm:gap-6 lg:gap-7 ${communityMemberGridClass}`}>
              {MEMBER_TEAM.map((member, idx) => (
                <AdminProfileCard
                  key={member.id}
                  admin={member}
                  index={idx}
                  onInteractiveHover={onInteractiveHover}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
