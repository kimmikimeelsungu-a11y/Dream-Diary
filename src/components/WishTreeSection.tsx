import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ShieldCheck,
  Sparkles,
  Trash2,
  TreePine,
  X,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  OperationType,
  db,
  getFriendlyFirestoreMessage,
  handleFirestoreError,
} from '../firebase/config';
import { useFirebase } from '../context/FirebaseContext';
import {
  type AccentTone,
  WISH_CONSTRAINTS,
  computeWishKey,
  sanitizePlainText,
  validateWishInput,
} from '../utils/sanctuaryValidation';
import { AnimatedTeddyBear, FloralCornerCluster } from './RomanticDecorations';
import { ButterflySvg } from './ButterflySvg';
import { StarSpark } from './CelestialOrnaments';

interface WishDoc {
  id: string;
  message: string;
  displayName: string;
  ornamentColor: AccentTone;
  status: 'pending' | 'approved';
}

const ORNAMENT_COLORS: Record<AccentTone, { hex: string; soft: string; label: string }> = {
  gold: { hex: '#FFD466', soft: 'rgba(255,212,102,0.3)', label: 'Gold Star' },
  cyan: { hex: '#48E5FF', soft: 'rgba(72,229,255,0.3)', label: 'Cyan Crystal' },
  amethyst: { hex: '#C8A2FF', soft: 'rgba(157,107,255,0.32)', label: 'Amethyst' },
  rose: { hex: '#FF8AD6', soft: 'rgba(255,138,214,0.3)', label: 'Blossom Rose' },
};

/** Harmonious branch positions for up to 12 interactive hanging ornaments on the Wish Tree */
const ORNAMENT_SLOTS = [
  { x: 165, y: 158 },
  { x: 222, y: 122 },
  { x: 288, y: 112 },
  { x: 356, y: 138 },
  { x: 405, y: 184 },
  { x: 130, y: 212 },
  { x: 205, y: 194 },
  { x: 274, y: 174 },
  { x: 338, y: 202 },
  { x: 242, y: 228 },
  { x: 306, y: 234 },
  { x: 382, y: 236 },
];

export function WishTreeSection({
  onInteractiveHover,
}: {
  onInteractiveHover?: () => void;
}) {
  const { authReady, user, isAdmin, authBusy, authError, signInWithGoogle } = useFirebase();

  const [wishes, setWishes] = useState<WishDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedWish, setSelectedWish] = useState<WishDoc | null>(null);

  // Submit Wish drawer
  const [wishFormOpen, setWishFormOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [ornamentColor, setOrnamentColor] = useState<AccentTone>('gold');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  // Admin moderation drawer
  const [modOpen, setModOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadWishes = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    const path = 'wishes';
    try {
      const q = isAdmin
        ? query(collection(db, path), orderBy('createdAt', 'desc'), limit(40))
        : query(
            collection(db, path),
            where('status', '==', 'approved'),
            limit(30),
          );
      const snap = await getDocs(q);
      const items: WishDoc[] = snap.docs
        .map((d) => {
          const data = d.data();
          const ts = data.createdAt?.toMillis?.() ?? 0;
          return {
            id: d.id,
            message: String(data.message ?? ''),
            displayName: String(data.displayName ?? 'Dreamer'),
            ornamentColor: (['gold', 'cyan', 'amethyst', 'rose'].includes(String(data.ornamentColor))
              ? data.ornamentColor
              : 'gold') as AccentTone,
            status: (data.status === 'approved' ? 'approved' : 'pending') as 'pending' | 'approved',
            _ts: ts,
          };
        })
        .sort((a, b) => b._ts - a._ts)
        .map(({ _ts: _unused, ...rest }) => rest);
      setWishes(items);
    } catch (err) {
      setLoadError(getFriendlyFirestoreMessage(err));
      try {
        handleFirestoreError(err, OperationType.LIST, path);
      } catch {
        // Logged by handleFirestoreError
      }
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authReady) return;
    void loadWishes();
  }, [authReady, loadWishes]);

  const handleSubmitWish = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!user || !user.emailVerified) {
      setFeedback({
        kind: 'error',
        text: 'Please sign in with Google first to hang your wish safely on the tree.',
      });
      return;
    }

    const validationError = validateWishInput({ message, displayName });
    if (validationError) {
      setFeedback({ kind: 'error', text: validationError });
      return;
    }

    setSubmitting(true);
    try {
      const cleanMessage = sanitizePlainText(message, WISH_CONSTRAINTS.messageMax);
      const cleanName =
        sanitizePlainText(displayName, WISH_CONSTRAINTS.displayNameMax) || 'Dreamer';
      const wishKey = await computeWishKey(cleanMessage);
      const wishId = `w_${wishKey}`;

      // Check existing rate-limit doc & duplicate wish doc before atomic batch
      const limitRef = doc(db, 'wishLimits', user.uid);
      const wishRef = doc(db, 'wishes', wishId);
      const [limitSnap, wishSnap] = await Promise.all([
        getDoc(limitRef).catch((err) => {
          handleFirestoreError(err, OperationType.GET, `wishLimits/${user.uid}`);
        }),
        getDoc(wishRef).catch(() => null),
      ]);

      if (wishSnap && wishSnap.exists()) {
        setFeedback({
          kind: 'error',
          text: 'That exact wish is already glowing on the tree. Try writing a unique wish!',
        });
        setSubmitting(false);
        return;
      }

      if (limitSnap && limitSnap.exists()) {
        const lastWishAt = limitSnap.data().lastWishAt?.toMillis?.() ?? 0;
        const elapsedSec = (Date.now() - lastWishAt) / 1000;
        if (lastWishAt && elapsedSec < WISH_CONSTRAINTS.cooldownSeconds) {
          const waitSec = Math.ceil(WISH_CONSTRAINTS.cooldownSeconds - elapsedSec);
          setFeedback({
            kind: 'error',
            text: `Please wait ${waitSec}s before hanging another wish.`,
          });
          setSubmitting(false);
          return;
        }
        if (limitSnap.data().lastWishKey === wishKey) {
          setFeedback({
            kind: 'error',
            text: 'You recently shared this wish. Try a fresh wish for the stars!',
          });
          setSubmitting(false);
          return;
        }
      }

      // Atomic batch write: zero PII in /wishes + server-side cooldown in /wishLimits
      const batch = writeBatch(db);
      batch.set(wishRef, {
        message: cleanMessage,
        displayName: cleanName,
        ornamentColor,
        status: 'pending',
        wishKey,
        createdAt: serverTimestamp(),
      });

      if (limitSnap && limitSnap.exists()) {
        batch.update(limitRef, {
          lastWishAt: serverTimestamp(),
          lastWishKey: wishKey,
        });
      } else {
        batch.set(limitRef, {
          uid: user.uid,
          lastWishAt: serverTimestamp(),
          lastWishKey: wishKey,
        });
      }

      await batch.commit().catch((err) => {
        handleFirestoreError(err, OperationType.WRITE, `wishes/${wishId}`);
      });

      setMessage('');
      setDisplayName('');
      setFeedback({
        kind: 'success',
        text: 'Your wish has risen to the stars and awaits admin approval before glowing on the tree.',
      });
      if (isAdmin) await loadWishes();
    } catch (err) {
      setFeedback({ kind: 'error', text: getFriendlyFirestoreMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (wish: WishDoc) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'wishes', wish.id), {
        status: 'approved',
        approvedAt: serverTimestamp(),
      }).catch((err) => {
        handleFirestoreError(err, OperationType.UPDATE, `wishes/${wish.id}`);
      });
      await loadWishes();
      setFeedback({ kind: 'success', text: 'Wish blessed and hung on the canopy!' });
    } catch (err) {
      setFeedback({ kind: 'error', text: getFriendlyFirestoreMessage(err) });
    }
  };

  const handleDeleteWish = async (id: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'wishes', id)).catch((err) => {
        handleFirestoreError(err, OperationType.DELETE, `wishes/${id}`);
      });
      setConfirmDeleteId(null);
      if (selectedWish?.id === id) setSelectedWish(null);
      await loadWishes();
      setFeedback({ kind: 'success', text: 'Wish removed.' });
    } catch (err) {
      setFeedback({ kind: 'error', text: getFriendlyFirestoreMessage(err) });
    }
  };

  const approvedWishes = wishes.filter((w) => w.status === 'approved');
  const pendingWishes = wishes.filter((w) => w.status === 'pending');

  return (
    <section
      id="wishes"
      aria-labelledby="wishes-heading"
      className="relative z-10 py-16 sm:py-28 px-4 sm:px-8 scroll-mt-16 overflow-x-clip"
    >
      {/* Starry Meadow Background blended into midnight blue */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <img
          src="/src/assets/images/wish_tree_bg_1797876761689.jpg"
          alt=""
          className="w-full h-full object-cover object-center opacity-[0.26]"
          style={{
            maskImage:
              'radial-gradient(ellipse 88% 80% at 50% 54%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.48) 58%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 88% 80% at 50% 54%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.48) 58%, transparent 100%)',
          }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#020B25_0%,rgba(2,11,37,0.4)_20%,rgba(2,11,37,0.38)_80%,#020B25_100%)]" />
      </div>

      <div className="max-w-[1160px] mx-auto relative">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-8 sm:mb-12"
        >
          <p className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-medium tracking-[0.2em] text-[#98E2FF] mb-2.5 uppercase">
            <TreePine className="w-3.5 h-3.5 text-[#48E5FF]" />
            <span>Community Wishes</span>
            <StarSpark className="w-2.5 h-2.5" color="#FFD466" />
          </p>
          <h2
            id="wishes-heading"
            className="font-display font-extrabold text-[clamp(1.45rem,5.8vw,3rem)] tracking-[0.06em] dream-heading-gradient text-balance"
          >
            WISH TREE
          </h2>
          <p className="font-serif-poetic italic text-[1.08rem] sm:text-2xl text-[#DCEEFF] mt-2 max-w-2xl mx-auto text-balance">
            &ldquo;Whisper a dream to the golden branches — approved wishes bloom forever as glowing stars.&rdquo;
          </p>
          <div aria-hidden="true" className="section-celestial-divider mx-auto mt-4 sm:mt-6" />

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setWishFormOpen((v) => !v);
                setFeedback(null);
              }}
              onMouseEnter={onInteractiveHover}
              className="dream-btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold tracking-[0.12em] uppercase text-[#FFFFFF] cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#FFE6A3]" />
              <span>{wishFormOpen ? 'Close Wish Form' : 'Hang a Wish'}</span>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => setModOpen((v) => !v)}
                onMouseEnter={onInteractiveHover}
                className="dream-btn-glass inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold tracking-[0.1em] uppercase text-[#FFE08A] border border-[#FFD466]/45 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Moderate ({pendingWishes.length} pending)</span>
              </button>
            )}
          </div>
        </motion.div>

        {/* Make a Wish Form Drawer */}
        <AnimatePresence>
          {wishFormOpen && (
            <motion.form
              onSubmit={handleSubmitWish}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.24 }}
              className="dream-glass rounded-3xl p-5 sm:p-8 max-w-[620px] mx-auto mb-10 border border-[#48E5FF]/42 text-left"
            >
              <div className="flex items-center justify-between gap-4 mb-4">
                <h3 className="font-display font-bold text-lg text-[#F5FAFF]">
                  Leave a Wish Beneath the Stars
                </h3>
                <button
                  type="button"
                  onClick={() => setWishFormOpen(false)}
                  aria-label="Close wish form"
                  className="dream-btn-glass w-9 h-9 rounded-full inline-flex items-center justify-center text-[#EAF7FF] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {!user ? (
                <div className="rounded-2xl border border-[#48E5FF]/28 bg-[#040E2B]/78 p-5 text-center">
                  <p className="text-sm text-[#DCEEFF] leading-relaxed">
                    Sign in with Google to protect the Wish Tree from spam. Your email and private account details are{' '}
                    <span className="text-[#FFE08A] font-semibold">never shown publicly</span>.
                  </p>
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    disabled={authBusy}
                    className="mt-4 dream-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold tracking-[0.12em] uppercase text-white cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{authBusy ? 'Connecting...' : 'Continue with Google'}</span>
                  </button>
                  {authError && (
                    <p className="mt-2.5 text-xs text-[#FFB3C6]" role="alert">
                      {authError}
                    </p>
                  )}
                </div>
              ) : (
                <>
                  <label className="block">
                    <span className="block text-[11px] font-semibold tracking-[0.12em] uppercase text-[#B8EDFF] mb-1.5">
                      Your Wish ({message.length}/{WISH_CONSTRAINTS.messageMax})
                    </span>
                    <textarea
                      required
                      rows={3}
                      minLength={WISH_CONSTRAINTS.messageMin}
                      maxLength={WISH_CONSTRAINTS.messageMax}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="May every creative soul in Dream Diary shine brightly..."
                      className="w-full rounded-xl bg-[#040E2B]/90 border border-[#48E5FF]/35 px-3.5 py-2.5 text-sm text-[#F5FAFF] placeholder:text-[#7898C4] focus:outline-none focus:border-[#48E5FF]"
                    />
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    <label className="block">
                      <span className="block text-[11px] font-semibold tracking-[0.12em] uppercase text-[#B8EDFF] mb-1.5">
                        Nickname (Optional, Public)
                      </span>
                      <input
                        type="text"
                        maxLength={WISH_CONSTRAINTS.displayNameMax}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Dreamer"
                        className="w-full rounded-xl bg-[#040E2B]/90 border border-[#48E5FF]/35 px-3.5 py-2.5 text-sm text-[#F5FAFF] placeholder:text-[#7898C4] focus:outline-none focus:border-[#48E5FF]"
                      />
                    </label>

                    <div>
                      <span className="block text-[11px] font-semibold tracking-[0.12em] uppercase text-[#B8EDFF] mb-1.5">
                        Ornament Glow
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {(Object.keys(ORNAMENT_COLORS) as AccentTone[]).map((tone) => (
                          <button
                            key={tone}
                            type="button"
                            onClick={() => setOrnamentColor(tone)}
                            className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer ${
                              ornamentColor === tone ? 'scale-110 border-white' : 'border-transparent opacity-75'
                            }`}
                            style={{
                              backgroundColor: ORNAMENT_COLORS[tone].hex,
                              boxShadow: `0 0 12px ${ORNAMENT_COLORS[tone].soft}`,
                            }}
                            aria-label={ORNAMENT_COLORS[tone].label}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-[11px] text-[#9CC0E8]">
                    Wishes are reviewed by an admin before appearing publicly. No email or private data is ever saved on your wish.
                  </p>

                  {feedback && (
                    <p
                      role="status"
                      className={`mt-3 text-xs font-medium ${
                        feedback.kind === 'success' ? 'text-[#88FFE0]' : 'text-[#FFB3C6]'
                      }`}
                    >
                      {feedback.text}
                    </p>
                  )}

                  <div className="mt-4 flex justify-end">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="dream-btn-primary px-6 py-2.5 rounded-full text-xs font-bold tracking-[0.12em] uppercase text-white cursor-pointer disabled:opacity-60"
                    >
                      {submitting ? 'Sending to Stars...' : 'Submit Wish'}
                    </button>
                  </div>
                </>
              )}
            </motion.form>
          )}
        </AnimatePresence>

        {/* Admin Moderation Drawer */}
        <AnimatePresence>
          {isAdmin && modOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="dream-glass rounded-3xl p-5 sm:p-7 max-w-[780px] mx-auto mb-10 border border-[#FFD466]/45 text-left"
            >
              <div className="flex items-center justify-between gap-4 mb-4">
                <h3 className="font-display font-bold text-lg text-[#FFF6DC]">
                  Admin Wish Moderation
                </h3>
                <button
                  type="button"
                  onClick={() => setModOpen(false)}
                  aria-label="Close moderation drawer"
                  className="dream-btn-glass w-8 h-8 rounded-full inline-flex items-center justify-center text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {pendingWishes.length === 0 ? (
                <p className="text-sm text-[#CBE2FA]">No pending wishes waiting right now.</p>
              ) : (
                <div className="space-y-3">
                  {pendingWishes.map((w) => (
                    <div
                      key={w.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#040E2B]/80 p-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm text-[#F5FAFF] leading-relaxed">&ldquo;{w.message}&rdquo;</p>
                        <p className="text-[11px] text-[#FFE08A] mt-1">
                          — {w.displayName} &middot; {ORNAMENT_COLORS[w.ornamentColor].label}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleApprove(w)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#145B56] hover:bg-[#197871] text-[#D2FFF5] cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        {confirmDeleteId === w.id ? (
                          <button
                            type="button"
                            onClick={() => void handleDeleteWish(w.id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#B8204B] text-white cursor-pointer"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(w.id)}
                            aria-label="Delete wish"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#3A0E24] text-[#FFA8C2] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interactive Sculpted Celestial Wish Tree Centerpiece */}
        <div className="relative max-w-[580px] mx-auto mb-10">
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute top-10 -left-8 animate-float-a opacity-85 z-20"
          >
            <ButterflySvg size={34} variant="violet" flapDuration="0.88s" className="-rotate-12" />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute top-16 -right-8 animate-float-b opacity-85 z-20"
          >
            <ButterflySvg size={32} variant="cyan" flapDuration="0.92s" className="rotate-12" />
          </div>

          <div className="relative">
            <svg
              viewBox="0 0 540 420"
              fill="none"
              className="w-full h-auto overflow-visible"
              role="img"
              aria-label="Glowing magical Wish Tree with golden branches and hanging star ornaments"
            >
              <defs>
                <linearGradient id="wish-trunk" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6D4B28" />
                  <stop offset="48%" stopColor="#E6BC72" />
                  <stop offset="72%" stopColor="#FFF0BA" />
                  <stop offset="100%" stopColor="#7A5230" />
                </linearGradient>
                <radialGradient id="wish-canopy-a" cx="50%" cy="46%" r="54%">
                  <stop offset="0%" stopColor="#8BF4FF" stopOpacity="0.45" />
                  <stop offset="48%" stopColor="#8B6BFF" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#020B25" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="wish-canopy-b" cx="45%" cy="38%" r="52%">
                  <stop offset="0%" stopColor="#FFD2EE" stopOpacity="0.34" />
                  <stop offset="56%" stopColor="#48E5FF" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#020B25" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Soft luminous canopy clouds */}
              <ellipse cx="270" cy="182" rx="228" ry="136" fill="url(#wish-canopy-a)" />
              <ellipse cx="235" cy="148" rx="154" ry="96" fill="url(#wish-canopy-b)" />
              <ellipse cx="322" cy="168" rx="146" ry="88" fill="url(#wish-canopy-b)" />

              {/* Golden trunk & sweeping fantasy branches */}
              <path
                d="M242 388 C252 340 256 290 256 242 C240 222 198 196 146 184 M270 388 C264 338 268 286 276 232 C292 204 338 176 392 172 M268 262 C264 218 258 174 268 112 M254 226 C228 188 196 154 176 128 M282 222 C314 186 346 154 368 122 M298 388 C284 342 280 302 284 268 C312 248 352 238 398 242"
                stroke="url(#wish-trunk)"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d="M214 396 C234 380 248 370 258 356 M326 396 C306 382 292 370 282 356"
                stroke="#FFD466"
                strokeOpacity="0.72"
                strokeWidth="4.5"
                strokeLinecap="round"
              />

              {/* Delicate glowing golden & sapphire foliage dots */}
              {[
                [150, 154, '#48E5FF', 4],
                [188, 128, '#FFD466', 4.5],
                [248, 100, '#E8C8FF', 5],
                [318, 106, '#48E5FF', 4.5],
                [378, 134, '#FF9AD8', 4],
                [412, 190, '#FFD466', 4.2],
                [124, 198, '#D8B4FF', 4],
                [192, 178, '#72F2FF', 3.6],
                [294, 152, '#FFE6A3', 4],
                [348, 180, '#FF9AD8', 3.5],
                [228, 212, '#82F2FF', 3.4],
                [328, 224, '#D8B4FF', 3.6],
              ].map(([cx, cy, fill, r], idx) => (
                <circle
                  key={idx}
                  cx={Number(cx)}
                  cy={Number(cy)}
                  r={Number(r)}
                  fill={String(fill)}
                  opacity="0.88"
                  className="animate-star-twinkle-slow"
                  style={{ animationDelay: `${(idx % 5) * 0.55}s` }}
                />
              ))}

              {/* Interactive Hanging Wish Ornaments */}
              {approvedWishes.slice(0, ORNAMENT_SLOTS.length).map((wish, idx) => {
                const slot = ORNAMENT_SLOTS[idx];
                const col = ORNAMENT_COLORS[wish.ornamentColor];
                return (
                  <g
                    key={wish.id}
                    className="wish-ornament-sway cursor-pointer"
                    style={{
                      transformOrigin: `${slot.x}px ${slot.y - 16}px`,
                      animationDelay: `${(idx % 4) * 0.45}s`,
                    }}
                    onClick={() => setSelectedWish(wish)}
                  >
                    <line
                      x1={slot.x}
                      y1={slot.y - 18}
                      x2={slot.x}
                      y2={slot.y}
                      stroke="#FFE6A3"
                      strokeOpacity="0.65"
                      strokeWidth="1"
                    />
                    <circle cx={slot.x} cy={slot.y + 6} r="13" fill={col.soft} />
                    <path
                      d={`M${slot.x} ${slot.y - 3} L${slot.x + 3.2} ${slot.y + 3.2} L${slot.x + 9.5} ${slot.y + 6} L${slot.x + 3.2} ${slot.y + 8.8} L${slot.x} ${slot.y + 15} L${slot.x - 3.2} ${slot.y + 8.8} L${slot.x - 9.5} ${slot.y + 6} L${slot.x - 3.2} ${slot.y + 3.2} Z`}
                      fill={col.hex}
                      stroke="#FFFFFF"
                      strokeWidth="0.9"
                    />
                  </g>
                );
              })}

              {/* Ground starlight glow */}
              <ellipse cx="270" cy="392" rx="140" ry="18" fill="rgba(72,229,255,0.18)" />
            </svg>

            {/* Cute Peeking Teddy & Blooming Flowers around tree roots */}
            <AnimatedTeddyBear
              pose="heart"
              fur="cream"
              ribbonColor="#48E5FF"
              className="pointer-events-none hidden sm:block absolute bottom-2 left-6 w-[76px] h-[78px] z-20"
            />
            <FloralCornerCluster
              corner="br"
              tone="royal-pastel"
              className="pointer-events-none absolute -bottom-2 right-0 sm:right-6 w-[66px] h-[66px] sm:w-[96px] sm:h-[96px] z-20"
            />
          </div>

          {/* Selected Ornament Floating Wish Card */}
          <AnimatePresence>
            {selectedWish && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="mt-3 dream-glass rounded-2xl p-4 sm:p-5 border text-left flex items-start justify-between gap-4"
                style={{ borderColor: ORNAMENT_COLORS[selectedWish.ornamentColor].hex }}
              >
                <div>
                  <p className="font-serif-poetic italic text-base sm:text-lg text-[#F5FAFF]">
                    &ldquo;{selectedWish.message}&rdquo;
                  </p>
                  <p
                    className="text-xs font-semibold mt-1.5"
                    style={{ color: ORNAMENT_COLORS[selectedWish.ornamentColor].hex }}
                  >
                    — {selectedWish.displayName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedWish(null)}
                  aria-label="Close selected wish"
                  className="text-[#B8D8FA] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Approved Wishes Gallery (clean, mobile-readable cards) */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="dream-glass rounded-2xl h-28 animate-pulse border border-white/10" />
            ))}
          </div>
        ) : loadError ? (
          <p className="text-center text-sm text-[#FFC4D4]">{loadError}</p>
        ) : approvedWishes.length === 0 ? (
          <div className="dream-glass rounded-3xl p-7 max-w-[560px] mx-auto text-center border border-[#48E5FF]/25">
            <p className="font-serif-poetic italic text-base sm:text-lg text-[#DCEEFF]">
              Be the first dreamer to hang a glowing wish on the canopy above. Every wish is lovingly reviewed before it shines publicly.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {approvedWishes.map((w) => {
              const col = ORNAMENT_COLORS[w.ornamentColor];
              return (
                <article
                  key={w.id}
                  className="dream-glass rounded-2xl p-5 text-left flex flex-col justify-between gap-3"
                  style={{ borderColor: `${col.hex}55` }}
                >
                  <p className="font-serif-poetic italic text-[1.06rem] text-[#F5FAFF] leading-relaxed">
                    &ldquo;{w.message}&rdquo;
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: col.hex }}>
                      <StarSpark className="w-2.5 h-2.5" color={col.hex} />
                      <span>{w.displayName}</span>
                    </span>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteWish(w.id)}
                        aria-label="Remove wish"
                        className="text-[#FFA8C2] hover:text-white cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
