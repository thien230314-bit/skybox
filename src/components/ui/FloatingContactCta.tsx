import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface FloatingContactCtaProps {
  hidden?: boolean;
}

function ZaloIcon() {
  return (
    <svg viewBox="0 0 36 36" className="h-6 w-6 fill-current" aria-hidden="true">
      <path d="M18 3C9.716 3 3 9.15 3 16.737c0 4.302 2.15 8.14 5.512 10.656-.214 1.65-.927 3.702-1.883 5.016-.27.37.043.88.49.79 2.382-.481 5.093-1.469 6.847-2.46 1.298.338 2.666.522 4.034.522 8.284 0 15-6.15 15-13.737C33 9.15 26.284 3 18 3Z" />
      <text
        x="18"
        y="20.4"
        textAnchor="middle"
        fontSize="8.8"
        fontWeight="800"
        fontFamily="Inter, Arial, sans-serif"
        fill="#0068FF"
        letterSpacing="-0.2"
      >
        Zalo
      </text>
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
      <path d="M13.5 21.5v-8.1h2.72l.41-3.16H13.5V8.22c0-.91.25-1.54 1.56-1.54h1.67V3.86A22.4 22.4 0 0 0 14.3 3.7c-2.4 0-4.05 1.47-4.05 4.16v2.38H7.5v3.16h2.75v8.1h3.25Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 stroke-current"
      fill="none"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5.2" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Symbolic Floating Social Consultation Dock (Zalo, Facebook, Instagram)
 * anchored bottom-right with square buttons, strong shake, and inline preview notice (no external redirect).
 */
export function FloatingContactCta({ hidden = false }: FloatingContactCtaProps) {
  const { t } = useLanguage();
  const [activeId, setActiveId] = useState<'zalo' | 'facebook' | 'instagram' | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState(false);

  useEffect(() => {
    if (!activeId) return;
    const timer = window.setTimeout(() => setActiveId(null), 3500);
    return () => window.clearTimeout(timer);
  }, [activeId]);

  if (hidden) return null;

  const channels = [
    {
      id: 'zalo' as const,
      name: 'Zalo',
      handle: 'Zalo · 1900 6868',
      aria: t('Chat Zalo tư vấn ngay với Skybox', 'Chat on Zalo with Skybox stylist'),
      tooltip: t('Chat Zalo tư vấn ngay', 'Chat on Zalo'),
      badge: t('Tư vấn', 'Chat'),
      bgClass: 'bg-[#0068FF] text-white shadow-[0_10px_26px_rgba(0,104,255,0.45)]',
      ringColor: 'bg-[#0068FF]/45',
      shakeClass: 'cta-shake-strong',
      hasPulse: true,
      icon: <ZaloIcon />,
    },
    {
      id: 'facebook' as const,
      name: 'Facebook',
      handle: 'Facebook · Skybox Vietnam',
      aria: t('Nhắn tin Facebook Fanpage Skybox', 'Message Skybox on Facebook'),
      tooltip: t('Nhắn tin Facebook', 'Message on Facebook'),
      bgClass: 'bg-[#1877F2] text-white shadow-[0_10px_24px_rgba(24,119,242,0.42)]',
      ringColor: 'bg-[#1877F2]/40',
      shakeClass: 'cta-shake-stagger-1',
      hasPulse: true,
      icon: <FacebookIcon />,
    },
    {
      id: 'instagram' as const,
      name: 'Instagram',
      handle: 'Instagram · @skybox.vn',
      aria: t('Nhắn tin Instagram @skybox.vn', 'DM @skybox.vn on Instagram'),
      tooltip: t('Inbox Instagram @skybox.vn', 'DM Instagram @skybox.vn'),
      bgClass:
        'bg-[linear-gradient(135deg,#F58529_0%,#DD2A7B_52%,#8134AF_82%,#515BD4_100%)] text-white shadow-[0_10px_24px_rgba(221,42,123,0.42)]',
      ringColor: 'bg-[#DD2A7B]/40',
      shakeClass: 'cta-shake-stagger-2',
      hasPulse: true,
      icon: <InstagramIcon />,
    },
  ];

  const activeChannel = channels.find((c) => c.id === activeId) ?? null;

  return (
    <aside
      data-floating-dock="cta"
      aria-label={t('Kênh tư vấn trực tiếp', 'Direct Consultation Channels')}
      className="pointer-events-none fixed bottom-4 right-3 z-[78] flex flex-col items-end gap-2.5 sm:bottom-5 sm:right-5 sm:gap-3"
    >
      <AnimatePresence>
        {activeChannel && (
          <motion.div
            key={activeChannel.id}
            role="status"
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="pointer-events-auto mb-0.5 flex max-w-[235px] items-start gap-2.5 rounded-2xl border border-[#111111]/12 bg-white/95 px-3.5 py-2.5 text-left text-[#111111] shadow-xl backdrop-blur-md dark:border-white/15 dark:bg-[#15151A]/95 dark:text-[#F4F4F5]"
          >
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] font-bold">{activeChannel.handle}</p>
              <p className="mt-0.5 text-[10.5px] leading-snug text-[#6B7280] dark:text-[#A1A1AA]">
                {t(
                  'Nút liên hệ minh họa · Tư vấn trực tuyến 09:30 – 21:30.',
                  'Symbolic contact button · Online stylist 09:30 – 21:30.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveId(null)}
              aria-label={t('Đóng thông báo liên hệ', 'Close contact notice')}
              className="mt-0.5 shrink-0 rounded-md p-0.5 text-[#6B7280] hover:text-[#111111] dark:text-[#A1A1AA] dark:hover:text-white"
            >
              <X size={13} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Dock (>= 1024px): all 3 brand CTAs stay visible */}
      <div className="hidden lg:flex lg:flex-col lg:items-end lg:gap-3">
        {channels.map((ch) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => setActiveId((prev) => (prev === ch.id ? null : ch.id))}
            aria-label={ch.aria}
            aria-pressed={activeId === ch.id}
            className="cta-dock-item group pointer-events-auto relative flex items-center"
          >
            <span className="pointer-events-none mr-2.5 inline-block translate-x-1 whitespace-nowrap rounded-full border border-[#111111]/10 bg-[#111111] px-3 py-1.5 text-[11.5px] font-semibold text-white opacity-0 shadow-lg transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 dark:border-white/15 dark:bg-[#F4F4F5] dark:text-[#111111]">
              {ch.tooltip}
            </span>

            {ch.badge && (
              <span className="mr-1.5 hidden items-center gap-1 rounded-full border border-[#0068FF]/25 bg-white/95 px-2.5 py-1 text-[10.5px] font-bold tracking-tight text-[#0068FF] shadow-md backdrop-blur-md transition-opacity group-hover:opacity-0 dark:border-[#60A5FA]/30 dark:bg-[#15151A]/95 dark:text-[#60A5FA] 2xl:inline-flex">
                <span className="h-1.5 w-1.5 animate-ping rounded-full bg-[#22C55E]" />
                <span>{ch.badge}</span>
              </span>
            )}

            <span className="relative flex h-[50px] w-[50px] items-center justify-center">
              {ch.hasPulse && (
                <>
                  <span
                    aria-hidden="true"
                    className={`cta-ring-pulse pointer-events-none absolute inset-0 rounded-2xl ${ch.ringColor}`}
                  />
                  {ch.id === 'zalo' && (
                    <span
                      aria-hidden="true"
                      className={`cta-ring-pulse-delay pointer-events-none absolute inset-0 rounded-2xl ${ch.ringColor}`}
                    />
                  )}
                </>
              )}

              <span
                className={`${ch.shakeClass} relative flex h-[50px] w-[50px] items-center justify-center rounded-2xl ring-2 ring-white/90 transition-transform duration-200 group-hover:scale-110 active:scale-95 dark:ring-[#15151A] ${ch.bgClass}`}
              >
                {ch.icon}
                {ch.id === 'zalo' && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-[#22C55E] dark:border-[#15151A]"
                  />
                )}
              </span>
            </span>
          </button>
        ))}
      </div>

      {/* Mobile & Tablet (< 1024px): 1 compact trigger expanding with spring stagger into 3 CTAs */}
      <div className="flex flex-col items-end gap-2.5 lg:hidden">
        <AnimatePresence>
          {mobileExpanded &&
            channels.map((ch, idx) => (
              <motion.button
                key={ch.id}
                type="button"
                data-testid={`mobile-cta-${ch.id}`}
                onClick={() => setActiveId((prev) => (prev === ch.id ? null : ch.id))}
                aria-label={ch.aria}
                aria-pressed={activeId === ch.id}
                initial={{ opacity: 0, y: 20, scale: 0.55 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.5 }}
                transition={{
                  type: 'spring',
                  stiffness: 440,
                  damping: 24,
                  delay: (channels.length - 1 - idx) * 0.055,
                }}
                whileTap={{ scale: 0.92 }}
                className="pointer-events-auto flex origin-bottom-right items-center gap-2"
              >
                <span className="rounded-full border border-[#111111]/10 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#111111] shadow-md backdrop-blur-md dark:border-white/15 dark:bg-[#15151A]/95 dark:text-[#F4F4F5]">
                  {ch.name}
                </span>
                <span
                  className={`relative flex h-11 w-11 items-center justify-center rounded-xl ring-2 ring-white/90 dark:ring-[#15151A] ${ch.bgClass}`}
                >
                  {ch.icon}
                </span>
              </motion.button>
            ))}
        </AnimatePresence>

        <motion.button
          type="button"
          data-testid="mobile-cta-toggle"
          onClick={() => {
            setMobileExpanded((prev) => {
              if (prev) setActiveId(null);
              return !prev;
            });
          }}
          aria-expanded={mobileExpanded}
          aria-label={
            mobileExpanded
              ? t('Thu gọn kênh tư vấn', 'Collapse consultation channels')
              : t('Mở kênh tư vấn Zalo / Facebook / Instagram', 'Open Zalo / Facebook / Instagram chat')
          }
          whileTap={{ scale: 0.92 }}
          className={`pointer-events-auto relative flex h-12 w-12 items-center justify-center rounded-2xl ring-2 ring-white/90 transition-colors duration-200 dark:ring-[#15151A] ${
            mobileExpanded
              ? 'bg-[#111111] text-white shadow-[0_12px_28px_rgba(17,17,17,0.35)] dark:bg-[#F4F4F5] dark:text-[#111111]'
              : 'bg-[#0068FF] text-white shadow-[0_10px_24px_rgba(0,104,255,0.42)]'
          }`}
        >
          {!mobileExpanded && (
            <>
              <span
                aria-hidden="true"
                className="cta-ring-pulse pointer-events-none absolute inset-0 rounded-2xl bg-[#0068FF]/40"
              />
              <span
                aria-hidden="true"
                className="cta-ring-pulse-delay pointer-events-none absolute inset-0 rounded-2xl bg-[#0068FF]/35"
              />
            </>
          )}

          <AnimatePresence mode="wait" initial={false}>
            {mobileExpanded ? (
              <motion.span
                key="close"
                initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
                transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                className="relative flex items-center justify-center"
              >
                <X size={20} strokeWidth={2.3} />
              </motion.span>
            ) : (
              <motion.span
                key="open"
                initial={{ opacity: 0, rotate: 90, scale: 0.6 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: -90, scale: 0.6 }}
                transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                className="relative flex items-center justify-center"
              >
                <MessageCircle size={21} strokeWidth={2.1} />
              </motion.span>
            )}
          </AnimatePresence>

          {!mobileExpanded && (
            <span
              aria-hidden="true"
              className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-[#22C55E] dark:border-[#15151A]"
            />
          )}
        </motion.button>
      </div>
    </aside>
  );
}
