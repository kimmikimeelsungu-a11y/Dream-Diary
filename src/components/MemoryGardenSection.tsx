import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  Eye,
  EyeOff,
  Flower2,
  ImagePlus,
  LogOut,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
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
  CURATED_MEMORY_IMAGES,
  MEMORY_CONSTRAINTS,
  formatMemoryDate,
  sanitizePlainText,
  validateMemoryInput,
} from '../utils/sanctuaryValidation';
import { ResilientImage } from './ResilientImage';
import { ButterflySvg } from './ButterflySvg';
import { FloralCornerCluster, FloatingPetalsTrail } from './RomanticDecorations';
import { StarSpark } from './CelestialOrnaments';

interface MemoryDoc {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  memoryDate: string;
  published: boolean;
  accentTone: AccentTone;
  authorUid: string;
  authorName: string;
}

const TONE_STYLES: Record<
  AccentTone,
  { border: string; glow: string; badge: string; label: string }
> = {
  cyan: {
    border: 'rgba(72, 229, 255, 0.48)',
    glow: 'rgba(72, 229, 255, 0.25)',
    badge: '#8CF0FF',
    label: 'Starlight Cyan',
  },
  amethyst: {
    border: 'rgba(176, 136, 255, 0.5)',
    glow: 'rgba(157, 107, 255, 0.28)',
    badge: '#D8B8FF',
    label: 'Amethyst',
  },
  gold: {
    border: 'rgba(255, 212, 102, 0.52)',
    glow: 'rgba(255, 212, 102, 0.24)',
    badge: '#FFE49E',
    label: 'Champagne Gold',
  },
  rose: {
    border: 'rgba(255, 138, 214, 0.5)',
    glow: 'rgba(255, 114, 198, 0.26)',
    badge: '#FFB8E6',
    label: 'Blossom Rose',
  },
};

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function MemoryGardenSection({
  onInteractiveHover,
}: {
  onInteractiveHover?: () => void;
}) {
  const { authReady, user, isAdmin, authBusy, authError, signInWithGoogle, signOut } = useFirebase();

  const [memories, setMemories] = useState<MemoryDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selected, setSelected] = useState<MemoryDoc | null>(null);

  // Admin panel & form state
  const [manageOpen, setManageOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState<string>(CURATED_MEMORY_IMAGES[0].url);
  const [memoryDate, setMemoryDate] = useState(todayIso());
  const [accentTone, setAccentTone] = useState<AccentTone>('cyan');
  const [published, setPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const loadMemories = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    const path = 'memories';
    try {
      const q = isAdmin
        ? query(collection(db, path), orderBy('memoryDate', 'desc'), limit(24))
        : query(
            collection(db, path),
            where('published', '==', true),
            limit(24),
          );
      const snap = await getDocs(q);
      const items: MemoryDoc[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title ?? ''),
            description: String(data.description ?? ''),
            imageUrl: String(data.imageUrl ?? CURATED_MEMORY_IMAGES[0].url),
            memoryDate: String(data.memoryDate ?? todayIso()),
            published: Boolean(data.published),
            accentTone: (['cyan', 'amethyst', 'gold', 'rose'].includes(String(data.accentTone))
              ? data.accentTone
              : 'cyan') as AccentTone,
            authorUid: String(data.authorUid ?? ''),
            authorName: String(data.authorName ?? 'Admin'),
          };
        })
        .sort((a, b) => b.memoryDate.localeCompare(a.memoryDate));
      setMemories(items);
    } catch (err) {
      setLoadError(getFriendlyFirestoreMessage(err));
      try {
        handleFirestoreError(err, OperationType.LIST, path);
      } catch {
        // Error logged with full context by handleFirestoreError
      }
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authReady) return;
    void loadMemories();
  }, [authReady, loadMemories]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setImageUrl(CURATED_MEMORY_IMAGES[0].url);
    setMemoryDate(todayIso());
    setAccentTone('cyan');
    setPublished(true);
  };

  const startEdit = (mem: MemoryDoc) => {
    setEditingId(mem.id);
    setTitle(mem.title);
    setDescription(mem.description);
    setImageUrl(mem.imageUrl);
    setMemoryDate(mem.memoryDate);
    setAccentTone(mem.accentTone);
    setPublished(mem.published);
    setFeedback(null);
    setManageOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !user) return;
    setFeedback(null);

    const validationError = validateMemoryInput({ title, description, imageUrl, memoryDate });
    if (validationError) {
      setFeedback({ kind: 'error', text: validationError });
      return;
    }

    setSaving(true);
    const cleanTitle = sanitizePlainText(title, MEMORY_CONSTRAINTS.titleMax);
    const cleanDesc = sanitizePlainText(description, MEMORY_CONSTRAINTS.descriptionMax);
    const cleanUrl = imageUrl.trim();
    const cleanDate = memoryDate.trim();
    const authorName = sanitizePlainText(
      user.displayName || 'Dream Diary Admin',
      MEMORY_CONSTRAINTS.authorNameMax,
    );

    try {
      if (editingId) {
        const path = `memories/${editingId}`;
        await updateDoc(doc(db, 'memories', editingId), {
          title: cleanTitle,
          description: cleanDesc,
          imageUrl: cleanUrl,
          memoryDate: cleanDate,
          published,
          accentTone,
          authorName,
          updatedAt: serverTimestamp(),
        }).catch((err) => {
          handleFirestoreError(err, OperationType.UPDATE, path);
        });
        setFeedback({ kind: 'success', text: 'Memory updated in the garden.' });
      } else {
        await addDoc(collection(db, 'memories'), {
          title: cleanTitle,
          description: cleanDesc,
          imageUrl: cleanUrl,
          memoryDate: cleanDate,
          published,
          accentTone,
          authorUid: user.uid,
          authorName,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch((err) => {
          handleFirestoreError(err, OperationType.CREATE, 'memories');
        });
        setFeedback({ kind: 'success', text: 'New memory planted in the garden.' });
      }
      resetForm();
      await loadMemories();
    } catch (err) {
      setFeedback({ kind: 'error', text: getFriendlyFirestoreMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (mem: MemoryDoc) => {
    if (!isAdmin) return;
    setFeedback(null);
    try {
      await updateDoc(doc(db, 'memories', mem.id), {
        published: !mem.published,
        updatedAt: serverTimestamp(),
      }).catch((err) => {
        handleFirestoreError(err, OperationType.UPDATE, `memories/${mem.id}`);
      });
      await loadMemories();
      setFeedback({
        kind: 'success',
        text: !mem.published ? 'Memory published for visitors.' : 'Memory moved to drafts.',
      });
    } catch (err) {
      setFeedback({ kind: 'error', text: getFriendlyFirestoreMessage(err) });
    }
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) return;
    setFeedback(null);
    try {
      await deleteDoc(doc(db, 'memories', id)).catch((err) => {
        handleFirestoreError(err, OperationType.DELETE, `memories/${id}`);
      });
      setConfirmDeleteId(null);
      if (selected?.id === id) setSelected(null);
      await loadMemories();
      setFeedback({ kind: 'success', text: 'Memory removed from the garden.' });
    } catch (err) {
      setFeedback({ kind: 'error', text: getFriendlyFirestoreMessage(err) });
    }
  };

  const visibleMemories = isAdmin ? memories : memories.filter((m) => m.published);

  return (
    <section
      id="memories"
      aria-labelledby="memories-heading"
      className="relative z-10 py-16 sm:py-28 px-4 sm:px-8 scroll-mt-16 overflow-x-clip"
    >
      {/* Atmospheric Sanctuary Garden Backdrop blended seamlessly into midnight sky */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <img
          src="/src/assets/images/memory_garden_bg_1797876760305.jpg"
          alt=""
          className="w-full h-full object-cover object-center opacity-[0.22]"
          style={{
            maskImage:
              'radial-gradient(ellipse 86% 78% at 50% 50%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 58%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 86% 78% at 50% 50%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 58%, transparent 100%)',
          }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#020B25_0%,rgba(2,11,37,0.45)_22%,rgba(2,11,37,0.45)_78%,#020B25_100%)]" />
      </div>

      <div className="max-w-[1200px] mx-auto relative">
        {/* Decorative outer floating petals & butterflies */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden xl:block absolute -left-24 top-20 w-[84px] h-[200px] opacity-70"
        >
          <FloatingPetalsTrail className="w-full h-full" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none hidden xl:block absolute -right-24 bottom-20 w-[84px] h-[200px] opacity-70 -scale-x-100"
        >
          <FloatingPetalsTrail className="w-full h-full" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 left-2 sm:top-6 sm:left-6 z-20 animate-float-a opacity-80"
        >
          <ButterflySvg size={34} variant="aurora" flapDuration="0.88s" className="-rotate-12" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 right-2 sm:top-10 sm:right-6 z-20 animate-float-b opacity-80"
        >
          <ButterflySvg size={32} variant="gold" flapDuration="0.94s" className="rotate-12" />
        </div>

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-10 sm:mb-14"
        >
          <p className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-medium tracking-[0.2em] text-[#FFB8E6] mb-2.5 uppercase">
            <Flower2 className="w-3.5 h-3.5 text-[#FF8AD6]" />
            <span>Community Gallery</span>
            <StarSpark className="w-2.5 h-2.5" color="#FFD466" />
          </p>
          <h2
            id="memories-heading"
            className="font-display font-extrabold text-[clamp(1.45rem,5.8vw,3rem)] tracking-[0.06em] dream-heading-gradient text-balance"
          >
            MEMORY GARDEN
          </h2>
          <p className="font-serif-poetic italic text-[1.08rem] sm:text-2xl text-[#DCEEFF] mt-2 max-w-2xl mx-auto text-balance">
            &ldquo;Cherished moments preserved beneath glowing willow branches and starlight.&rdquo;
          </p>
          <div aria-hidden="true" className="section-celestial-divider mx-auto mt-4 sm:mt-6" />

          {/* Subtle Admin Management Control Row */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {isAdmin ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setManageOpen((v) => !v);
                  }}
                  onMouseEnter={onInteractiveHover}
                  className="dream-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold tracking-[0.12em] uppercase text-[#F5FAFF] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{manageOpen ? 'Close Curator Form' : 'Add Memory'}</span>
                </button>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.1em] text-[#FFE08A]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin Verified</span>
                </span>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  disabled={authBusy}
                  className="dream-btn-glass inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11px] font-semibold text-[#CBE2FA] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                disabled={authBusy}
                onMouseEnter={onInteractiveHover}
                className="dream-btn-glass inline-flex items-center gap-2 px-4 py-2 rounded-full text-[11px] font-semibold tracking-[0.1em] uppercase text-[#CBE6FF] hover:text-[#FFFFFF] cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#48E5FF]" />
                <span>{user ? 'Switch Admin Account' : 'Admin Sign In'}</span>
              </button>
            )}
          </div>

          {authError && (
            <p className="mt-3 text-xs text-[#FFB3C6]" role="alert">
              {authError}
            </p>
          )}
        </motion.div>

        {/* Admin Curator Drawer / Form */}
        <AnimatePresence>
          {isAdmin && manageOpen && (
            <motion.form
              onSubmit={handleSave}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="dream-glass rounded-3xl p-5 sm:p-8 max-w-[760px] mx-auto mb-10 border border-[#FFD466]/40"
            >
              <div className="flex items-center justify-between gap-4 mb-5">
                <h3 className="font-display font-bold text-lg sm:text-xl text-[#FFF6DC] flex items-center gap-2">
                  <ImagePlus className="w-5 h-5 text-[#FFD466]" />
                  <span>{editingId ? 'Edit Community Memory' : 'Add a New Memory'}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setManageOpen(false);
                    resetForm();
                  }}
                  aria-label="Close memory form"
                  className="dream-btn-glass w-9 h-9 rounded-full inline-flex items-center justify-center text-[#EAF7FF] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-left">
                  <span className="block text-[11px] font-semibold tracking-[0.12em] uppercase text-[#B8EDFF] mb-1.5">
                    Title ({title.length}/{MEMORY_CONSTRAINTS.titleMax})
                  </span>
                  <input
                    type="text"
                    required
                    minLength={MEMORY_CONSTRAINTS.titleMin}
                    maxLength={MEMORY_CONSTRAINTS.titleMax}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Midnight Lantern Gathering"
                    className="w-full rounded-xl bg-[#040E2B]/90 border border-[#48E5FF]/35 px-3.5 py-2.5 text-sm text-[#F5FAFF] placeholder:text-[#7898C4] focus:outline-none focus:border-[#48E5FF]"
                  />
                </label>

                <label className="block text-left">
                  <span className="block text-[11px] font-semibold tracking-[0.12em] uppercase text-[#B8EDFF] mb-1.5">
                    Memory Date
                  </span>
                  <input
                    type="date"
                    required
                    value={memoryDate}
                    onChange={(e) => setMemoryDate(e.target.value)}
                    className="w-full rounded-xl bg-[#040E2B]/90 border border-[#48E5FF]/35 px-3.5 py-2.5 text-sm text-[#F5FAFF] focus:outline-none focus:border-[#48E5FF]"
                  />
                </label>
              </div>

              <label className="block text-left mt-4">
                <span className="block text-[11px] font-semibold tracking-[0.12em] uppercase text-[#B8EDFF] mb-1.5">
                  Short Description ({description.length}/{MEMORY_CONSTRAINTS.descriptionMax})
                </span>
                <textarea
                  required
                  rows={3}
                  minLength={MEMORY_CONSTRAINTS.descriptionMin}
                  maxLength={MEMORY_CONSTRAINTS.descriptionMax}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Share the story behind this Dream Diary moment..."
                  className="w-full rounded-xl bg-[#040E2B]/90 border border-[#48E5FF]/35 px-3.5 py-2.5 text-sm text-[#F5FAFF] placeholder:text-[#7898C4] focus:outline-none focus:border-[#48E5FF]"
                />
              </label>

              <div className="mt-4 text-left">
                <span className="block text-[11px] font-semibold tracking-[0.12em] uppercase text-[#B8EDFF] mb-1.5">
                  Photograph URL (https://) or Pick Gallery Art
                </span>
                <input
                  type="text"
                  required
                  maxLength={MEMORY_CONSTRAINTS.imageUrlMax}
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/memory-photo.jpg"
                  className="w-full rounded-xl bg-[#040E2B]/90 border border-[#48E5FF]/35 px-3.5 py-2.5 text-sm text-[#F5FAFF] placeholder:text-[#7898C4] focus:outline-none focus:border-[#48E5FF]"
                />
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {CURATED_MEMORY_IMAGES.map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => setImageUrl(img.url)}
                      className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border transition-colors cursor-pointer ${
                        imageUrl === img.url
                          ? 'bg-[#48E5FF]/22 border-[#48E5FF] text-[#FFFFFF]'
                          : 'bg-[#040E2B]/70 border-white/15 text-[#B9D8F8] hover:border-[#48E5FF]/60'
                      }`}
                    >
                      {img.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  {(Object.keys(TONE_STYLES) as AccentTone[]).map((tone) => (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => setAccentTone(tone)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                        accentTone === tone
                          ? 'text-[#FFFFFF]'
                          : 'text-[#B8D2F2] border-white/15 opacity-75 hover:opacity-100'
                      }`}
                      style={
                        accentTone === tone
                          ? {
                              borderColor: TONE_STYLES[tone].border,
                              backgroundColor: TONE_STYLES[tone].glow,
                            }
                          : undefined
                      }
                    >
                      {TONE_STYLES[tone].label}
                    </button>
                  ))}
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#DCEEFF] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={published}
                    onChange={(e) => setPublished(e.target.checked)}
                    className="accent-[#48E5FF] w-4 h-4"
                  />
                  <span>Publish immediately</span>
                </label>
              </div>

              {feedback && (
                <p
                  role="status"
                  className={`mt-4 text-xs font-medium ${
                    feedback.kind === 'success' ? 'text-[#88FFE0]' : 'text-[#FFB3C6]'
                  }`}
                >
                  {feedback.text}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setManageOpen(false);
                    resetForm();
                  }}
                  className="dream-btn-glass px-4 py-2.5 rounded-full text-xs font-semibold text-[#DCEEFF] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="dream-btn-primary px-6 py-2.5 rounded-full text-xs font-bold tracking-[0.12em] uppercase text-[#FFFFFF] cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Plant Memory'}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Feedback Banner Outside Form */}
        {!manageOpen && feedback && (
          <div className="max-w-[600px] mx-auto mb-6 text-center">
            <p
              role="status"
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border ${
                feedback.kind === 'success'
                  ? 'border-[#2CF2DC]/50 bg-[#05292E]/70 text-[#B8FFF4]'
                  : 'border-[#FF85A1]/50 bg-[#2C0B1E]/70 text-[#FFC4D4]'
              }`}
            >
              {feedback.text}
            </p>
          </div>
        )}

        {/* Memories Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="dream-glass rounded-3xl h-[330px] animate-pulse border border-white/10"
              />
            ))}
          </div>
        ) : loadError ? (
          <div className="dream-glass rounded-3xl p-8 max-w-[540px] mx-auto text-center border border-[#FF85A1]/35">
            <p className="text-sm text-[#FFC4D4]">{loadError}</p>
          </div>
        ) : visibleMemories.length === 0 ? (
          <div className="relative dream-glass rounded-3xl p-8 sm:p-12 max-w-[660px] mx-auto text-center border border-[#48E5FF]/28">
            <FloralCornerCluster
              corner="tl"
              tone="blush-lavender"
              className="pointer-events-none absolute -top-5 -left-4 w-[70px] h-[70px] sm:w-[94px] sm:h-[94px]"
            />
            <Flower2 className="w-10 h-10 text-[#FF9AD8] mx-auto mb-3 opacity-85" />
            <h3 className="font-display font-bold text-lg sm:text-xl text-[#F5FAFF]">
              The Memory Garden Awaits Its First Bloom
            </h3>
            <p className="font-serif-poetic italic text-base sm:text-lg text-[#CBE2FA] mt-2">
              Authorized admins can plant cherished community photographs, dates, and stories here — saved securely for every visitor.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
            {visibleMemories.map((mem, idx) => {
              const tone = TONE_STYLES[mem.accentTone];
              return (
                <motion.article
                  key={mem.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.14 }}
                  transition={{ duration: 0.55, delay: (idx % 3) * 0.08 }}
                  className="group relative dream-glass rounded-3xl overflow-hidden flex flex-col"
                  style={{ borderColor: tone.border }}
                >
                  <button
                    type="button"
                    onClick={() => setSelected(mem)}
                    onMouseEnter={onInteractiveHover}
                    className="relative h-52 sm:h-56 w-full overflow-hidden text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#48E5FF]"
                    aria-label={`View memory ${mem.title}`}
                  >
                    <ResilientImage
                      src={mem.imageUrl}
                      alt={mem.title}
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020B25] via-[#020B25]/18 to-transparent"
                    />
                    {!mem.published && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-[0.12em] uppercase bg-[#2A164F]/90 border border-[#D8B4FF]/60 text-[#F2E6FF]">
                        Draft
                      </span>
                    )}
                    <span
                      className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.06em]"
                      style={{ color: tone.badge }}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{formatMemoryDate(mem.memoryDate)}</span>
                    </span>
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <h3 className="font-display font-bold text-lg text-[#F5FAFF] leading-snug">
                        {mem.title}
                      </h3>
                      <p className="text-sm text-[#CBE2FA] mt-2 leading-relaxed line-clamp-3">
                        {mem.description}
                      </p>
                    </div>

                    {isAdmin && (
                      <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEdit(mem)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white/8 hover:bg-white/16 text-[#E4F4FF] cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleTogglePublish(mem)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white/8 hover:bg-white/16 text-[#FFE6A3] cursor-pointer"
                          >
                            {mem.published ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            <span>{mem.published ? 'Hide' : 'Publish'}</span>
                          </button>
                        </div>

                        {confirmDeleteId === mem.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleDelete(mem.id)}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#B8204B] text-white cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded-lg text-[11px] text-[#CBE2FA] cursor-pointer"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(mem.id)}
                            aria-label={`Delete ${mem.title}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#3A0E24]/70 hover:bg-[#5E1437] text-[#FFA8C2] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Memory Lightbox Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-[#010514]/88 backdrop-blur-md"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[680px] dream-glass rounded-3xl overflow-hidden border border-[#48E5FF]/45 max-h-[90svh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close memory detail"
                className="absolute top-3.5 right-3.5 z-10 dream-btn-glass w-9 h-9 rounded-full inline-flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="w-full h-60 sm:h-80 overflow-hidden bg-[#020B25]">
                <ResilientImage
                  src={selected.imageUrl}
                  alt={selected.title}
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="p-6 sm:p-8 text-left">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFE08A] mb-2">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{formatMemoryDate(selected.memoryDate)}</span>
                </p>
                <h3 className="font-display font-extrabold text-xl sm:text-2xl text-[#F5FAFF]">
                  {selected.title}
                </h3>
                <p className="text-sm sm:text-base text-[#DCEEFF] leading-relaxed mt-3 whitespace-pre-line">
                  {selected.description}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
