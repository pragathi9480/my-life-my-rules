import React, { useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Edit2,
  ImagePlus,
  Layout,
  Lock,
  MapPin,
  Move,
  Palette,
  Plus,
  Quote,
  Sparkles,
  Star,
  Sticker,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  CELESTIAL_STICKER_KEYS,
  DEFAULT_STICKER_KEYS,
  DREAM_BOOK_DEFAULT_CATEGORIES,
  REWARDS_SHOP_CATALOG,
} from '../../data/defaults';
import { deleteImageFromIDB, processAndStoreImage } from '../../services/idb';
import {
  CoverStyleId,
  DreamCard,
  DreamPage,
  DreamStatus,
  FrameStyleId,
  PageLayoutId,
  PaperThemeId,
} from '../../types';
import { formatShortDate, toLocalDateString, uid } from '../../utils/date';
import { ConfirmModal } from '../ConfirmModal';
import { IDBImage } from '../IDBImage';
import {
  COVER_STYLES,
  FRAME_CLASSES,
  PAPER_THEMES,
  ScrapbookStickerSVG,
  WASHI_COLORS,
} from './DreamBookScrapbookParts';

export const DreamBookModule: React.FC = () => {
  const { state, updateState, pushToast, setActiveSection } = useApp();
  const today = toLocalDateString();

  const [view, setView] = useState<'cover' | 'book' | 'achieved'>('cover');
  const [spreadIndex, setSpreadIndex] = useState(0); // desktop: pair index (0 => pages 0,1)
  const [mobilePageIndex, setMobilePageIndex] = useState(0);
  const [flipDir, setFlipDir] = useState<'next' | 'prev' | null>(null);

  // Page management & customization
  const [activeEditPageId, setActiveEditPageId] = useState<string | null>(null);
  const [pageModalOpen, setPageModalOpen] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageCategory, setNewPageCategory] = useState(DREAM_BOOK_DEFAULT_CATEGORIES[0]);
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [newPageSubtitle, setNewPageSubtitle] = useState('');
  const [renamingPage, setRenamingPage] = useState<DreamPage | null>(null);
  const [deletePageTarget, setDeletePageTarget] = useState<DreamPage | null>(null);

  // Sticker & Theme drawer
  const [customizePageId, setCustomizePageId] = useState<string | null>(null);

  // Dream card modal
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [targetPageId, setTargetPageId] = useState<string>('');
  const [editingCard, setEditingCard] = useState<DreamCard | null>(null);
  const [deleteCardTarget, setDeleteCardTarget] = useState<DreamCard | null>(null);

  // Achieve modal
  const [achieveTarget, setAchieveTarget] = useState<DreamCard | null>(null);
  const [achieveDate, setAchieveDate] = useState(today);
  const [achieveNote, setAchieveNote] = useState('');

  // Card form fields
  const [cTitle, setCTitle] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cNotes, setCNotes] = useState('');
  const [cQuote, setCQuote] = useState('');
  const [cTargetDate, setCTargetDate] = useState('');
  const [cLocation, setCLocation] = useState('');
  const [cStatus, setCStatus] = useState<DreamStatus>('Dreaming');
  const [cFrame, setCFrame] = useState<FrameStyleId>('polaroid-classic');
  const [cWashi, setCWashi] = useState<DreamCard['washiColor']>('lavender');
  const [cCaption, setCCaption] = useState('');
  const [cLabel, setCLabel] = useState('');
  const [cSize, setCSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [cImageId, setCImageId] = useState<string | undefined>(undefined);
  const [uploadingImg, setUploadingImg] = useState(false);

  // Touch swipe tracking for mobile
  const touchStartX = useRef<number | null>(null);

  const pages = useMemo(
    () => [...state.dreamBook.pages].sort((a, b) => a.order - b.order),
    [state.dreamBook.pages]
  );

  const unlockedRewards = new Set(state.achievements.unlockedRewardIds);
  const isRewardUnlocked = (type: string, value: string) => {
    const shopItem = REWARDS_SHOP_CATALOG.find((r) => r.type === type && r.value === value);
    if (!shopItem) return true; // default item
    return unlockedRewards.has(shopItem.id);
  };

  const availableStickers = useMemo(() => {
    const list = [...DEFAULT_STICKER_KEYS];
    if (unlockedRewards.has('reward_sticker_pack_celestial')) {
      list.push(...CELESTIAL_STICKER_KEYS);
    }
    return list;
  }, [state.achievements.unlockedRewardIds]);

  const allCategories = useMemo(
    () => Array.from(new Set([...DREAM_BOOK_DEFAULT_CATEGORIES, ...state.dreamBook.customCategories])),
    [state.dreamBook.customCategories]
  );

  const achievedDreams = useMemo(
    () => state.dreamBook.dreams.filter((d) => d.status === 'Achieved'),
    [state.dreamBook.dreams]
  );

  const totalSpreads = Math.max(1, Math.ceil(pages.length / 2));
  const safeSpread = Math.min(spreadIndex, totalSpreads - 1);
  const leftPage = pages[safeSpread * 2];
  const rightPage = pages[safeSpread * 2 + 1];
  const safeMobileIdx = Math.min(mobilePageIndex, Math.max(0, pages.length - 1));
  const mobilePage = pages[safeMobileIdx];

  const turnDesktopSpread = (dir: 'next' | 'prev') => {
    setFlipDir(dir);
    setTimeout(() => setFlipDir(null), 460);
    if (dir === 'next' && safeSpread < totalSpreads - 1) setSpreadIndex(safeSpread + 1);
    if (dir === 'prev' && safeSpread > 0) setSpreadIndex(safeSpread - 1);
  };

  const turnMobilePage = (dir: 'next' | 'prev') => {
    setFlipDir(dir);
    setTimeout(() => setFlipDir(null), 460);
    if (dir === 'next' && safeMobileIdx < pages.length - 1) setMobilePageIndex(safeMobileIdx + 1);
    if (dir === 'prev' && safeMobileIdx > 0) setMobilePageIndex(safeMobileIdx - 1);
  };

  const openAddCard = (pageId: string) => {
    setEditingCard(null);
    setTargetPageId(pageId);
    setCTitle('');
    setCDesc('');
    setCNotes('');
    setCQuote('');
    setCTargetDate('');
    setCLocation('');
    setCStatus('Dreaming');
    setCFrame('polaroid-classic');
    setCWashi('lavender');
    setCCaption('');
    setCLabel('');
    setCSize('md');
    setCImageId(undefined);
    setCardModalOpen(true);
  };

  const openEditCard = (card: DreamCard) => {
    setEditingCard(card);
    setTargetPageId(card.pageId);
    setCTitle(card.title);
    setCDesc(card.description);
    setCNotes(card.notes || '');
    setCQuote(card.quote || '');
    setCTargetDate(card.targetDate || '');
    setCLocation(card.location || '');
    setCStatus(card.status);
    setCFrame(card.frameStyle);
    setCWashi(card.washiColor);
    setCCaption(card.caption || '');
    setCLabel(card.label || '');
    setCSize(card.size);
    setCImageId(card.imageId);
    setCardModalOpen(true);
  };

  const handleCardImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const rec = await processAndStoreImage(file);
      setCImageId(rec.id);
      pushToast('Picture added to Dream Card', 'Saved reliably in local IndexedDB.', 'success');
    } catch (err) {
      pushToast(
        'Image upload error',
        err instanceof Error ? err.message : 'Unable to save image.',
        'warning'
      );
    } finally {
      setUploadingImg(false);
    }
  };

  const saveCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cTitle.trim()) return;
    if (editingCard) {
      updateState((prev) => ({
        ...prev,
        dreamBook: {
          ...prev.dreamBook,
          dreams: prev.dreamBook.dreams.map((d) =>
            d.id === editingCard.id
              ? {
                  ...d,
                  title: cTitle.trim(),
                  description: cDesc.trim(),
                  notes: cNotes.trim() || undefined,
                  quote: cQuote.trim() || undefined,
                  targetDate: cTargetDate || undefined,
                  location: cLocation.trim() || undefined,
                  status: cStatus,
                  achievedDate: cStatus === 'Achieved' ? d.achievedDate || today : undefined,
                  imageId: cImageId,
                  frameStyle: cFrame,
                  washiColor: cWashi,
                  caption: cCaption.trim() || undefined,
                  label: cLabel.trim() || undefined,
                  size: cSize,
                }
              : d
          ),
        },
      }));
      pushToast('Dream updated', cTitle.trim(), 'success');
    } else {
      const countOnPage = state.dreamBook.dreams.filter((d) => d.pageId === targetPageId).length;
      const newCard: DreamCard = {
        id: uid('dream'),
        pageId: targetPageId,
        title: cTitle.trim(),
        description: cDesc.trim(),
        notes: cNotes.trim() || undefined,
        quote: cQuote.trim() || undefined,
        targetDate: cTargetDate || undefined,
        location: cLocation.trim() || undefined,
        status: cStatus,
        achievedDate: cStatus === 'Achieved' ? today : undefined,
        imageId: cImageId,
        frameStyle: cFrame,
        washiColor: cWashi,
        caption: cCaption.trim() || undefined,
        label: cLabel.trim() || undefined,
        size: cSize,
        posX: 8 + (countOnPage % 2) * 44,
        posY: 12 + Math.floor(countOnPage / 2) * 38,
        rotation: countOnPage % 2 === 0 ? -2 : 2,
        createdAt: today,
      };
      updateState((prev) => ({
        ...prev,
        dreamBook: {
          ...prev.dreamBook,
          dreams: [...prev.dreamBook.dreams, newCard],
        },
      }));
      pushToast('Dream added to page', cTitle.trim(), 'success');
    }
    setCardModalOpen(false);
  };

  const confirmAchieveDream = (e: React.FormEvent) => {
    e.preventDefault();
    if (!achieveTarget) return;
    updateState((prev) => ({
      ...prev,
      dreamBook: {
        ...prev.dreamBook,
        dreams: prev.dreamBook.dreams.map((d) =>
          d.id === achieveTarget.id
            ? {
                ...d,
                status: 'Achieved',
                achievedDate: achieveDate || today,
                notes: achieveNote.trim() ? achieveNote.trim() : d.notes,
              }
            : d
        ),
      },
    }));
    confetti({ particleCount: 110, spread: 80, origin: { y: 0.65 } });
    pushToast(
      'Dream Come True!',
      `"${achieveTarget.title}" added to Dreams Come True collection!`,
      'achievement'
    );
    setAchieveTarget(null);
  };

  const confirmDeleteCard = async () => {
    if (!deleteCardTarget) return;
    if (deleteCardTarget.imageId) {
      await deleteImageFromIDB(deleteCardTarget.imageId).catch(() => {});
    }
    updateState((prev) => ({
      ...prev,
      dreamBook: {
        ...prev.dreamBook,
        dreams: prev.dreamBook.dreams.filter((d) => d.id !== deleteCardTarget.id),
      },
    }));
    setDeleteCardTarget(null);
    pushToast('Dream card removed', undefined, 'info');
  };

  const savePageAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPageTitle.trim()) return;
    const cat = customCategoryInput.trim() || newPageCategory;

    if (renamingPage) {
      updateState((prev) => ({
        ...prev,
        dreamBook: {
          ...prev.dreamBook,
          customCategories: customCategoryInput.trim()
            ? Array.from(new Set([...prev.dreamBook.customCategories, customCategoryInput.trim()]))
            : prev.dreamBook.customCategories,
          pages: prev.dreamBook.pages.map((p) =>
            p.id === renamingPage.id
              ? { ...p, title: newPageTitle.trim(), category: cat, subtitle: newPageSubtitle.trim() || undefined }
              : p
          ),
        },
      }));
      setRenamingPage(null);
      pushToast('Page updated', newPageTitle.trim(), 'success');
    } else {
      const nextOrder = pages.length > 0 ? Math.max(...pages.map((p) => p.order)) + 1 : 0;
      const newPage: DreamPage = {
        id: uid('page'),
        title: newPageTitle.trim(),
        category: cat,
        paperTheme: 'cream-linen',
        layout: 'polaroid-grid',
        stickers: [{ id: uid('st'), stickerKey: 'sparkle', x: 86, y: 12, scale: 1, rotation: 8 }],
        order: nextOrder,
        subtitle: newPageSubtitle.trim() || undefined,
      };
      updateState((prev) => ({
        ...prev,
        dreamBook: {
          ...prev.dreamBook,
          customCategories: customCategoryInput.trim()
            ? Array.from(new Set([...prev.dreamBook.customCategories, customCategoryInput.trim()]))
            : prev.dreamBook.customCategories,
          pages: [...prev.dreamBook.pages, newPage],
        },
      }));
      pushToast('New page created', newPageTitle.trim(), 'success');
    }
    setPageModalOpen(false);
    setNewPageTitle('');
    setNewPageSubtitle('');
    setCustomCategoryInput('');
  };

  const movePageOrder = (pageId: string, dir: -1 | 1) => {
    const idx = pages.findIndex((p) => p.id === pageId);
    const swapIdx = idx + dir;
    if (idx < 0 || swapIdx < 0 || swapIdx >= pages.length) return;
    const reordered = [...pages];
    [reordered[idx], reordered[swapIdx]] = [reordered[swapIdx], reordered[idx]];
    const withOrder = reordered.map((p, i) => ({ ...p, order: i }));
    updateState((prev) => ({
      ...prev,
      dreamBook: { ...prev.dreamBook, pages: withOrder },
    }));
  };

  const confirmDeletePage = async () => {
    if (!deletePageTarget) return;
    if (pages.length <= 1) {
      pushToast('Cannot delete last page', 'Your Dream Book needs at least one page.', 'warning');
      setDeletePageTarget(null);
      return;
    }
    const cardsOnPage = state.dreamBook.dreams.filter((d) => d.pageId === deletePageTarget.id);
    for (const card of cardsOnPage) {
      if (card.imageId) await deleteImageFromIDB(card.imageId).catch(() => {});
    }
    updateState((prev) => ({
      ...prev,
      dreamBook: {
        ...prev.dreamBook,
        pages: prev.dreamBook.pages.filter((p) => p.id !== deletePageTarget.id),
        dreams: prev.dreamBook.dreams.filter((d) => d.pageId !== deletePageTarget.id),
      },
    }));
    setDeletePageTarget(null);
    setSpreadIndex(0);
    setMobilePageIndex(0);
    pushToast('Page deleted', undefined, 'info');
  };

  const addStickerToPage = (pageId: string, stickerKey: string) => {
    updateState((prev) => ({
      ...prev,
      dreamBook: {
        ...prev.dreamBook,
        pages: prev.dreamBook.pages.map((p) =>
          p.id === pageId
            ? {
                ...p,
                stickers: [
                  ...p.stickers,
                  {
                    id: uid('st'),
                    stickerKey,
                    x: 15 + Math.floor(Math.random() * 68),
                    y: 16 + Math.floor(Math.random() * 66),
                    scale: 1,
                    rotation: Math.floor(Math.random() * 24) - 12,
                  },
                ],
              }
            : p
        ),
      },
    }));
  };

  const removeStickerFromPage = (pageId: string, stickerId: string) => {
    updateState((prev) => ({
      ...prev,
      dreamBook: {
        ...prev.dreamBook,
        pages: prev.dreamBook.pages.map((p) =>
          p.id === pageId
            ? { ...p, stickers: p.stickers.filter((s) => s.id !== stickerId) }
            : p
        ),
      },
    }));
  };

  const updatePageSettings = (pageId: string, patch: Partial<DreamPage>) => {
    updateState((prev) => ({
      ...prev,
      dreamBook: {
        ...prev.dreamBook,
        pages: prev.dreamBook.pages.map((p) => (p.id === pageId ? { ...p, ...patch } : p)),
      },
    }));
  };

  const renderScrapbookPage = (page: DreamPage | undefined, pageNumber: number) => {
    if (!page) {
      return (
        <div
          className="rounded-2xl p-6 flex flex-col items-center justify-center min-h-[540px] border"
          style={{
            background: PAPER_THEMES['cream-linen'].bg,
            borderColor: PAPER_THEMES['cream-linen'].border,
            color: PAPER_THEMES['cream-linen'].muted,
          }}
        >
          <Sparkles className="w-8 h-8 opacity-40 mb-2" />
          <p className="font-serif-display text-xl italic">A blank page waiting for your next dream</p>
          <button
            onClick={() => {
              setRenamingPage(null);
              setPageModalOpen(true);
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-purple-700 text-white text-xs font-semibold cursor-pointer"
          >
            + Create New Page
          </button>
        </div>
      );
    }

    const theme = PAPER_THEMES[page.paperTheme] || PAPER_THEMES['cream-linen'];
    const pageDreams = state.dreamBook.dreams.filter((d) => d.pageId === page.id);

    return (
      <div
        className="rounded-2xl p-5 sm:p-6 min-h-[560px] flex flex-col relative overflow-hidden border shadow-inner"
        style={{
          background: theme.bg,
          backgroundImage: `${theme.bg}, ${theme.pattern}`,
          backgroundSize: '100% 100%, 18px 18px',
          borderColor: theme.border,
          color: theme.text,
        }}
      >
        {/* Decorative Stickers on Page (click to remove when customizing) */}
        {page.stickers.map((st) => (
          <div
            key={st.id}
            style={{
              left: `${st.x}%`,
              top: `${st.y}%`,
              transform: `translate(-50%, -50%) rotate(${st.rotation}deg) scale(${st.scale})`,
            }}
            className="absolute z-10 group pointer-events-auto"
          >
            <ScrapbookStickerSVG stickerKey={st.stickerKey} className="w-9 h-9 drop-shadow-sm opacity-90" />
            <button
              onClick={() => removeStickerFromPage(page.id, st.id)}
              title="Remove sticker"
              className="opacity-0 group-hover:opacity-100 absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] flex items-center justify-center transition cursor-pointer"
            >
              ×
            </button>
          </div>
        ))}

        {/* Page Header */}
        <div className="relative z-20 flex items-start justify-between gap-2 pb-3 mb-4 border-b" style={{ borderColor: theme.border }}>
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-bold px-2.5 py-0.5 rounded-full bg-black/5 mb-1" style={{ color: theme.muted }}>
              {page.category}
            </div>
            <h3 className="font-serif-display text-2xl sm:text-3xl font-bold leading-tight truncate">
              {page.title}
            </h3>
            {page.subtitle && (
              <p className="font-handwritten text-base opacity-85 leading-snug" style={{ color: theme.muted }}>
                {page.subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => setCustomizePageId(customizePageId === page.id ? null : page.id)}
              title="Customize paper, layout & stickers"
              className="p-2 rounded-xl bg-black/5 hover:bg-black/10 transition cursor-pointer"
            >
              <Palette className="w-4 h-4" />
            </button>
            <button
              onClick={() => openAddCard(page.id)}
              className="px-3 py-1.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold inline-flex items-center gap-1 shadow cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Dream
            </button>
          </div>
        </div>

        {/* Inline Page Customizer */}
        {customizePageId === page.id && (
          <div className="relative z-30 mb-4 p-3.5 rounded-xl bg-white/85 backdrop-blur-md border border-purple-200 text-slate-800 space-y-3 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">Customize Page &amp; Stickers</span>
              <button onClick={() => setCustomizePageId(null)} className="p-1 cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div>
              <div className="text-[11px] font-semibold mb-1">Paper Texture</div>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(PAPER_THEMES) as PaperThemeId[]).map((pid) => {
                  const unlocked = isRewardUnlocked('paper', pid);
                  return (
                    <button
                      key={pid}
                      disabled={!unlocked}
                      onClick={() => updatePageSettings(page.id, { paperTheme: pid })}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                        page.paperTheme === pid
                          ? 'border-purple-600 bg-purple-100 text-purple-900'
                          : unlocked
                          ? 'border-stone-300 bg-white'
                          : 'border-stone-200 bg-stone-100 opacity-55 cursor-not-allowed'
                      }`}
                    >
                      {!unlocked && <Lock className="w-3 h-3 inline mr-1" />}
                      {PAPER_THEMES[pid].name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold mb-1">Layout</div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'polaroid-grid', label: 'Polaroid Grid' },
                    { id: 'editorial-spread', label: 'Editorial List' },
                    { id: 'freeform-collage', label: 'Freeform Collage' },
                  ] as { id: PageLayoutId; label: string }[]
                ).map((ly) => (
                  <button
                    key={ly.id}
                    onClick={() => updatePageSettings(page.id, { layout: ly.id })}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                      page.layout === ly.id
                        ? 'border-purple-600 bg-purple-100 text-purple-900'
                        : 'border-stone-300 bg-white'
                    }`}
                  >
                    <Layout className="w-3 h-3 inline mr-1" />
                    {ly.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold mb-1">Add Sticker to Page</div>
              <div className="flex flex-wrap gap-1.5">
                {availableStickers.map((sk) => (
                  <button
                    key={sk}
                    onClick={() => addStickerToPage(page.id, sk)}
                    className="p-1.5 rounded-lg bg-white border border-stone-200 hover:border-purple-400 cursor-pointer"
                    title={`Add ${sk} sticker`}
                  >
                    <ScrapbookStickerSVG stickerKey={sk} className="w-6 h-6" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Dream Cards */}
        <div className="relative z-20 flex-1">
          {pageDreams.length === 0 ? (
            <div className="h-full min-h-[340px] flex flex-col items-center justify-center text-center p-6 border-2 border-dashed rounded-2xl" style={{ borderColor: theme.border }}>
              <ScrapbookStickerSVG stickerKey="flower" className="w-12 h-12 mb-2 opacity-80" />
              <p className="font-serif-display text-xl font-semibold">This page awaits your vision</p>
              <p className="text-xs max-w-xs mt-1 mb-4" style={{ color: theme.muted }}>
                Add photos, Polaroid captions, locations, quotes, and dreams you want to bring to life.
              </p>
              <button
                onClick={() => openAddCard(page.id)}
                className="px-4 py-2 rounded-xl bg-purple-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add First Dream Card
              </button>
            </div>
          ) : (
            <div
              className={
                page.layout === 'editorial-spread'
                  ? 'space-y-4'
                  : page.layout === 'freeform-collage'
                  ? 'grid grid-cols-1 sm:grid-cols-2 gap-4 items-start'
                  : 'grid grid-cols-1 sm:grid-cols-2 gap-4 items-start'
              }
            >
              {pageDreams.map((card) => {
                const sizeClass =
                  card.size === 'lg' ? 'sm:col-span-2' : card.size === 'sm' ? 'scale-[0.96]' : '';
                return (
                  <div
                    key={card.id}
                    style={{
                      transform:
                        page.layout === 'freeform-collage'
                          ? `rotate(${card.rotation}deg)`
                          : undefined,
                    }}
                    className={`relative group transition duration-300 hover:z-30 hover:scale-[1.01] ${
                      FRAME_CLASSES[card.frameStyle] || FRAME_CLASSES['polaroid-classic']
                    } ${sizeClass} text-slate-800`}
                  >
                    {/* Washi Tape strip at top */}
                    <div
                      className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 rounded-xs shadow-xs pointer-events-none"
                      style={{
                        backgroundColor: WASHI_COLORS[card.washiColor] || WASHI_COLORS.lavender,
                        transform: 'translateX(-50%) rotate(-1.5deg)',
                      }}
                    />

                    {/* Card Label */}
                    {card.label && (
                      <span className="inline-block mb-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                        {card.label}
                      </span>
                    )}

                    {/* Image */}
                    {card.imageId ? (
                      <div className="w-full h-40 overflow-hidden bg-stone-100 mb-2.5 rounded-xs">
                        <IDBImage
                          imageId={card.imageId}
                          alt={card.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-full h-24 bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100 mb-2.5 flex flex-col items-center justify-center text-purple-400 rounded-xs">
                        <Sparkles className="w-5 h-5 mb-1" />
                        <span className="text-[10px] font-medium">Dream Card</span>
                      </div>
                    )}

                    {/* Handwritten Caption */}
                    {card.caption && (
                      <div className="font-handwritten text-lg text-center text-purple-900 leading-tight mb-1">
                        {card.caption}
                      </div>
                    )}

                    {/* Title & Description */}
                    <div className="px-1 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-serif-display text-lg font-bold leading-snug text-stone-900">
                          {card.title}
                        </h4>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            card.status === 'Achieved'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : card.status === 'In Progress'
                              ? 'bg-amber-100 text-amber-800 border border-amber-300'
                              : 'bg-purple-100 text-purple-800 border border-purple-200'
                          }`}
                        >
                          {card.status}
                        </span>
                      </div>

                      {card.description && (
                        <p className="text-xs text-stone-600 leading-relaxed">{card.description}</p>
                      )}

                      {card.quote && (
                        <p className="text-[11px] italic text-purple-800 bg-purple-50/70 p-2 rounded-lg flex gap-1.5">
                          <Quote className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{card.quote}</span>
                        </p>
                      )}

                      <div className="flex flex-wrap gap-2 text-[10px] text-stone-500 pt-1">
                        {card.location && (
                          <span className="inline-flex items-center gap-0.5">
                            <MapPin className="w-3 h-3" /> {card.location}
                          </span>
                        )}
                        {card.targetDate && (
                          <span className="inline-flex items-center gap-0.5">
                            <Calendar className="w-3 h-3" /> Target: {formatShortDate(card.targetDate)}
                          </span>
                        )}
                        {card.status === 'Achieved' && card.achievedDate && (
                          <span className="inline-flex items-center gap-0.5 text-emerald-700 font-bold">
                            <Star className="w-3 h-3 fill-emerald-600" /> Achieved {formatShortDate(card.achievedDate)}
                          </span>
                        )}
                      </div>

                      {/* Card Controls */}
                      <div className="pt-2 border-t border-stone-200 flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openEditCard(card)}
                            className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-600 cursor-pointer"
                            title="Edit dream"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteCardTarget(card)}
                            className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer"
                            title="Delete dream"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          {page.layout === 'freeform-collage' && (
                            <button
                              onClick={() =>
                                updateState((prev) => ({
                                  ...prev,
                                  dreamBook: {
                                    ...prev.dreamBook,
                                    dreams: prev.dreamBook.dreams.map((d) =>
                                      d.id === card.id
                                        ? { ...d, rotation: d.rotation === 3 ? -3 : d.rotation + 1.5 }
                                        : d
                                    ),
                                  },
                                }))
                              }
                              className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-600 cursor-pointer"
                              title="Tilt Polaroid"
                            >
                              <Move className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {card.status !== 'Achieved' && (
                          <button
                            onClick={() => {
                              setAchieveTarget(card);
                              setAchieveDate(today);
                              setAchieveNote(card.notes || '');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3 h-3" /> Mark Achieved
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Page Footer */}
        <div className="relative z-20 pt-4 mt-4 border-t flex items-center justify-between text-[11px]" style={{ borderColor: theme.border, color: theme.muted }}>
          <span className="font-handwritten text-base">My Dream Book</span>
          <span className="font-serif-display font-bold">Page {pageNumber}</span>
        </div>
      </div>
    );
  };

  const activeCover = COVER_STYLES[state.dreamBook.coverStyle] || COVER_STYLES['lavender-dream'];

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">MY DREAM BOOK</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Your interactive personal scrapbook — visualize dreams, customize pages, and celebrate when they come true.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setView('cover')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              view === 'cover' ? 'accent-btn' : 'bg-white/10 hover:bg-white/15'
            }`}
          >
            Book Cover
          </button>
          <button
            onClick={() => setView('book')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              view === 'book' ? 'accent-btn' : 'bg-white/10 hover:bg-white/15'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> Open Pages
          </button>
          <button
            onClick={() => setView('achieved')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              view === 'achieved'
                ? 'bg-gradient-to-r from-amber-500 to-pink-500 text-white shadow-lg'
                : 'bg-amber-500/15 border border-amber-400/30 text-amber-200 hover:bg-amber-500/25'
            }`}
          >
            <Star className="w-3.5 h-3.5 fill-current" /> Dreams Come True ({achievedDreams.length})
          </button>
        </div>
      </div>

      {/* A. BOOK COVER VIEW */}
      {view === 'cover' && (
        <div className="flex flex-col items-center justify-center py-4 space-y-6">
          <div
            className="w-full max-w-md rounded-r-3xl rounded-l-lg p-8 sm:p-10 relative overflow-hidden shadow-2xl border-2 transition-all duration-500"
            style={{
              background: activeCover.bg,
              borderColor: activeCover.gold,
              color: activeCover.text,
              minHeight: '520px',
              boxShadow: '0 28px 60px -15px rgba(0,0,0,0.65)',
            }}
          >
            {/* Book Spine */}
            <div
              className="absolute top-0 bottom-0 left-0 w-7 border-r"
              style={{ background: activeCover.spine, borderColor: activeCover.gold }}
            />

            {/* Gold Inner Filigree Border */}
            <div
              className="ml-5 h-full min-h-[440px] border rounded-2xl p-6 flex flex-col items-center justify-between text-center relative"
              style={{ borderColor: activeCover.gold }}
            >
              {/* Delicate Top Stickers */}
              <div className="flex items-center justify-between w-full opacity-90">
                <ScrapbookStickerSVG stickerKey="flower" className="w-10 h-10" />
                <ScrapbookStickerSVG stickerKey="star" className="w-7 h-7 animate-float-slow" />
                <ScrapbookStickerSVG stickerKey="butterfly" className="w-10 h-10" />
              </div>

              {/* Cover Title */}
              <div className="space-y-3 my-6">
                <div
                  className="text-[11px] uppercase tracking-[0.3em] font-bold"
                  style={{ color: activeCover.gold }}
                >
                  Personal Scrapbook &amp; Vision Journal
                </div>
                <h2 className="font-serif-display text-4xl sm:text-5xl font-bold tracking-wide leading-none">
                  MY DREAM BOOK
                </h2>
                <div className="w-24 h-0.5 mx-auto" style={{ backgroundColor: activeCover.gold }} />
                <p className="font-handwritten text-2xl opacity-90 px-2">
                  “Everything I dream of, everything I am becoming.”
                </p>
              </div>

              {/* Owner Nameplate & Open Button */}
              <div className="space-y-4 w-full">
                <div
                  className="inline-block px-5 py-2 rounded-full border text-xs font-semibold tracking-wider uppercase"
                  style={{ borderColor: activeCover.gold }}
                >
                  Belongs to {state.profile.displayName}
                </div>

                <div>
                  <button
                    onClick={() => setView('book')}
                    className="w-full py-3.5 px-6 rounded-2xl font-bold text-sm text-white shadow-xl transition transform hover:scale-[1.02] cursor-pointer"
                    style={{
                      background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
                    }}
                  >
                    Open My Dream Book →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Cover Style Selector */}
          <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-semibold mr-2" style={{ color: 'var(--text-muted)' }}>
              Book Cover Style:
            </span>
            {(Object.keys(COVER_STYLES) as CoverStyleId[]).map((cid) => {
              const unlocked = isRewardUnlocked('cover', cid);
              const selected = state.dreamBook.coverStyle === cid;
              return (
                <button
                  key={cid}
                  disabled={!unlocked}
                  onClick={() =>
                    updateState((prev) => ({
                      ...prev,
                      dreamBook: { ...prev.dreamBook, coverStyle: cid },
                    }))
                  }
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    selected
                      ? 'accent-btn border-transparent'
                      : unlocked
                      ? 'bg-white/10 border-white/15 hover:bg-white/15'
                      : 'bg-white/5 border-white/10 opacity-50 cursor-not-allowed'
                  }`}
                >
                  {!unlocked && <Lock className="w-3 h-3 inline mr-1" />}
                  {COVER_STYLES[cid].name}
                </button>
              );
            })}
            <button
              onClick={() => setActiveSection('achievements')}
              className="text-xs text-amber-300 hover:underline ml-2 cursor-pointer"
            >
              Unlock more in Rewards Shop
            </button>
          </div>
        </div>
      )}

      {/* B. REALISTIC OPEN BOOK VIEW */}
      {view === 'book' && (
        <div className="space-y-4 animate-book-open">
          {/* Page Management Strip */}
          <div className="glass-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {pages.map((p, idx) => {
                const isActiveDesktop = Math.floor(idx / 2) === safeSpread;
                const isActiveMobile = idx === safeMobileIdx;
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSpreadIndex(Math.floor(idx / 2));
                      setMobilePageIndex(idx);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      isActiveDesktop || isActiveMobile
                        ? 'bg-purple-500/35 border border-purple-300/50 text-white'
                        : 'bg-white/5 hover:bg-white/10 text-[var(--text-secondary)]'
                    }`}
                  >
                    {idx + 1}. {p.title}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setRenamingPage(null);
                  setNewPageTitle('');
                  setNewPageSubtitle('');
                  setPageModalOpen(true);
                }}
                className="accent-btn px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> New Page
              </button>
              <button
                onClick={() => setActiveEditPageId(activeEditPageId ? null : 'manage')}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer"
              >
                Organize Pages
              </button>
            </div>
          </div>

          {/* Organize Pages Panel */}
          {activeEditPageId === 'manage' && (
            <div className="glass-card rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Rename, Rearrange or Delete Pages
                </span>
                <button onClick={() => setActiveEditPageId(null)} className="p-1 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {pages.map((p, idx) => (
                  <div key={p.id} className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold truncate">
                      {idx + 1}. {p.title}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => movePageOrder(p.id, -1)}
                        disabled={idx === 0}
                        className="p-1 rounded hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                        title="Move earlier"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => movePageOrder(p.id, 1)}
                        disabled={idx === pages.length - 1}
                        className="p-1 rounded hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                        title="Move later"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setRenamingPage(p);
                          setNewPageTitle(p.title);
                          setNewPageCategory(p.category);
                          setNewPageSubtitle(p.subtitle || '');
                          setPageModalOpen(true);
                        }}
                        className="p-1 rounded hover:bg-white/10 cursor-pointer"
                        title="Rename page"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletePageTarget(p)}
                        className="p-1 rounded hover:bg-rose-500/20 text-rose-300 cursor-pointer"
                        title="Delete page"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DESKTOP TWO-PAGE SPREAD */}
          <div className="hidden lg:block">
            <div
              className={`grid grid-cols-2 gap-0 rounded-3xl p-3 bg-gradient-to-b from-[#2f233f] to-[#231932] shadow-2xl border border-purple-300/20 relative ${
                flipDir === 'next' ? 'animate-page-next' : flipDir === 'prev' ? 'animate-page-prev' : ''
              }`}
            >
              <div className="pr-1">{renderScrapbookPage(leftPage, safeSpread * 2 + 1)}</div>
              {/* Center Book Spine Shadow */}
              <div className="hidden lg:block pointer-events-none absolute top-3 bottom-3 left-1/2 -translate-x-1/2 w-6 bg-gradient-to-r from-black/25 via-black/45 to-black/25 z-30 rounded-full opacity-45" />
              <div className="pl-1">{renderScrapbookPage(rightPage, safeSpread * 2 + 2)}</div>
            </div>

            <div className="flex items-center justify-between mt-4">
              <button
                onClick={() => turnDesktopSpread('prev')}
                disabled={safeSpread === 0}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-40 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Previous Spread
              </button>
              <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Spread {safeSpread + 1} of {totalSpreads}
              </span>
              <button
                onClick={() => turnDesktopSpread('next')}
                disabled={safeSpread >= totalSpreads - 1}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-40 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                Next Spread <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* MOBILE / TABLET SINGLE-PAGE SWIPEABLE VIEW */}
          <div
            className="lg:hidden space-y-4"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const diff = e.changedTouches[0].clientX - touchStartX.current;
              if (diff < -50) turnMobilePage('next');
              if (diff > 50) turnMobilePage('prev');
              touchStartX.current = null;
            }}
          >
            <div
              className={`rounded-3xl p-2 bg-[#2a1f39] shadow-2xl ${
                flipDir === 'next' ? 'animate-page-next' : flipDir === 'prev' ? 'animate-page-prev' : ''
              }`}
            >
              {renderScrapbookPage(mobilePage, safeMobileIdx + 1)}
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={() => turnMobilePage('prev')}
                disabled={safeMobileIdx === 0}
                className="px-4 py-2.5 rounded-xl bg-white/10 disabled:opacity-40 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Prev Page
              </button>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Page {safeMobileIdx + 1} / {pages.length} (Swipe)
              </span>
              <button
                onClick={() => turnMobilePage('next')}
                disabled={safeMobileIdx >= pages.length - 1}
                className="px-4 py-2.5 rounded-xl bg-white/10 disabled:opacity-40 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                Next Page <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* G. DREAMS COME TRUE COLLECTION */}
      {view === 'achieved' && (
        <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6 border border-amber-400/30">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-bold">
              <Award className="w-4 h-4" /> Memory Vault &amp; Realized Dreams
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-bold">Dreams Come True</h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Every dream here began as a wish on a page — and became a real chapter of your life.
            </p>
          </div>

          {achievedDreams.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <ScrapbookStickerSVG stickerKey="star" className="w-12 h-12 mx-auto opacity-80" />
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                No achieved dreams yet. When a dream comes true in your Dream Book, click <strong>Mark Achieved</strong> to preserve the memory here!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {achievedDreams.map((dream) => (
                <div
                  key={dream.id}
                  className="bg-[#fffdf7] text-stone-800 p-3.5 pb-6 rounded-xl shadow-2xl border-2 border-amber-300 space-y-3"
                >
                  {dream.imageId && (
                    <div className="h-48 w-full rounded-lg overflow-hidden bg-stone-100">
                      <IDBImage imageId={dream.imageId} alt={dream.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="space-y-1.5 px-1">
                    <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      <Star className="w-3 h-3 fill-emerald-600" /> Dream Achieved •{' '}
                      {dream.achievedDate ? formatShortDate(dream.achievedDate) : ''}
                    </div>
                    <h3 className="font-serif-display text-2xl font-bold text-stone-900">{dream.title}</h3>
                    {dream.caption && <p className="font-handwritten text-lg text-purple-800">{dream.caption}</p>}
                    {dream.notes && <p className="text-xs text-stone-600 leading-relaxed">{dream.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add/Edit Dream Card Modal */}
      {cardModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
          <div className="glass-strong rounded-3xl max-w-lg w-full p-6 border border-white/15 space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">{editingCard ? 'Edit Dream Card' : 'Add Dream Card'}</h3>
              <button onClick={() => setCardModalOpen(false)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={saveCard} className="space-y-3 max-h-[75vh] overflow-y-auto pr-1">
              <div>
                <label className="block text-xs font-semibold mb-1">Upload Picture (Phone or Laptop)</label>
                <label className="flex items-center justify-center gap-2 p-3.5 rounded-xl border border-dashed border-white/25 hover:border-purple-400 cursor-pointer text-xs">
                  <ImagePlus className="w-4 h-4 text-purple-300" />
                  <span>{uploadingImg ? 'Optimizing & saving to IndexedDB...' : cImageId ? 'Replace Uploaded Photo' : 'Choose Image (JPG, PNG, WebP, GIF)'}</span>
                  <input type="file" accept="image/*" onChange={handleCardImageUpload} className="hidden" />
                </label>
              </div>

              <input
                type="text"
                required
                value={cTitle}
                onChange={(e) => setCTitle(e.target.value)}
                placeholder="Dream title (e.g., Visit Paris, Dream Studio)"
                className="input-field w-full text-sm"
              />

              <input
                type="text"
                value={cCaption}
                onChange={(e) => setCCaption(e.target.value)}
                placeholder="Handwritten-style Polaroid caption..."
                className="input-field w-full text-xs"
              />

              <textarea
                rows={2}
                value={cDesc}
                onChange={(e) => setCDesc(e.target.value)}
                placeholder="Describe this dream..."
                className="input-field w-full text-xs"
              />

              <input
                type="text"
                value={cQuote}
                onChange={(e) => setCQuote(e.target.value)}
                placeholder="Inspirational quote (optional)"
                className="input-field w-full text-xs"
              />

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={cLocation}
                  onChange={(e) => setCLocation(e.target.value)}
                  placeholder="Location (optional)"
                  className="input-field text-xs"
                />
                <input
                  type="date"
                  value={cTargetDate}
                  onChange={(e) => setCTargetDate(e.target.value)}
                  className="input-field text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <select
                  value={cStatus}
                  onChange={(e) => setCStatus(e.target.value as DreamStatus)}
                  className="input-field text-xs"
                >
                  <option value="Dreaming" className="bg-slate-900">Dreaming</option>
                  <option value="In Progress" className="bg-slate-900">In Progress</option>
                  <option value="Achieved" className="bg-slate-900">Achieved</option>
                </select>
                <select
                  value={cWashi}
                  onChange={(e) => setCWashi(e.target.value as DreamCard['washiColor'])}
                  className="input-field text-xs"
                >
                  <option value="lavender" className="bg-slate-900">Lavender Tape</option>
                  <option value="rose" className="bg-slate-900">Rose Tape</option>
                  <option value="gold" className="bg-slate-900">Gold Tape</option>
                  <option value="mint" className="bg-slate-900">Mint Tape</option>
                  <option value="sky" className="bg-slate-900">Sky Tape</option>
                </select>
                <select
                  value={cSize}
                  onChange={(e) => setCSize(e.target.value as DreamCard['size'])}
                  className="input-field text-xs"
                >
                  <option value="sm" className="bg-slate-900">Compact</option>
                  <option value="md" className="bg-slate-900">Standard</option>
                  <option value="lg" className="bg-slate-900">Wide Feature</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Frame Style</label>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'polaroid-classic', label: 'Classic Polaroid' },
                      { id: 'lavender-tape', label: 'Lavender' },
                      { id: 'vintage-deckle', label: 'Vintage' },
                      { id: 'gold-gilded', label: 'Gilded Gold' },
                      { id: 'starry-polaroid', label: 'Starry' },
                    ] as { id: FrameStyleId; label: string }[]
                  ).map((fr) => {
                    const unlocked = isRewardUnlocked('frame', fr.id);
                    return (
                      <button
                        type="button"
                        key={fr.id}
                        disabled={!unlocked}
                        onClick={() => setCFrame(fr.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                          cFrame === fr.id
                            ? 'accent-btn border-transparent'
                            : unlocked
                            ? 'bg-white/10 border-white/15'
                            : 'bg-white/5 border-white/10 opacity-45 cursor-not-allowed'
                        }`}
                      >
                        {!unlocked && <Lock className="w-3 h-3 inline mr-1" />}
                        {fr.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <input
                type="text"
                value={cLabel}
                onChange={(e) => setCLabel(e.target.value)}
                placeholder="Decorative label (e.g., Bucket List, 2027)"
                className="input-field w-full text-xs"
              />

              <textarea
                rows={2}
                value={cNotes}
                onChange={(e) => setCNotes(e.target.value)}
                placeholder="Personal notes..."
                className="input-field w-full text-xs"
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCardModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="accent-btn px-5 py-2 rounded-xl text-xs font-bold cursor-pointer">
                  Save Dream Card
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New / Rename Page Modal */}
      {pageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
          <div className="glass-strong rounded-2xl max-w-md w-full p-6 border border-white/15 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">{renamingPage ? 'Rename Dream Page' : 'Create New Dream Page'}</h3>
              <button onClick={() => setPageModalOpen(false)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={savePageAction} className="space-y-3">
              <input
                type="text"
                required
                value={newPageTitle}
                onChange={(e) => setNewPageTitle(e.target.value)}
                placeholder="Page title (e.g., Solo Travels 2027)"
                className="input-field w-full text-sm"
              />
              <select
                value={newPageCategory}
                onChange={(e) => setNewPageCategory(e.target.value)}
                className="input-field w-full text-xs"
              >
                {allCategories.map((cat) => (
                  <option key={cat} value={cat} className="bg-slate-900">{cat}</option>
                ))}
              </select>
              <input
                type="text"
                value={customCategoryInput}
                onChange={(e) => setCustomCategoryInput(e.target.value)}
                placeholder="Or create a new custom category..."
                className="input-field w-full text-xs"
              />
              <input
                type="text"
                value={newPageSubtitle}
                onChange={(e) => setNewPageSubtitle(e.target.value)}
                placeholder="Handwritten page subtitle (optional)"
                className="input-field w-full text-xs"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPageModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="accent-btn px-5 py-2 rounded-xl text-xs font-bold cursor-pointer">
                  {renamingPage ? 'Save Changes' : 'Create Page'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mark Dream Achieved Modal */}
      {achieveTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
          <div className="glass-strong rounded-3xl max-w-md w-full p-6 border border-emerald-400/35 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-emerald-300">Celebrate Your Achieved Dream!</h3>
              <button onClick={() => setAchieveTarget(null)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Record when <strong>{achieveTarget.title}</strong> became reality to preserve it in your Dreams Come True collection.
            </p>
            <form onSubmit={confirmAchieveDream} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Achievement Date</label>
                <input
                  type="date"
                  required
                  value={achieveDate}
                  onChange={(e) => setAchieveDate(e.target.value)}
                  className="input-field w-full text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Memory Note</label>
                <textarea
                  rows={3}
                  value={achieveNote}
                  onChange={(e) => setAchieveNote(e.target.value)}
                  placeholder="How did it feel when this dream came true?"
                  className="input-field w-full text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAchieveTarget(null)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                >
                  Celebrate &amp; Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteCardTarget)}
        title="Delete Dream Card?"
        message={`Remove "${deleteCardTarget?.title}" from your Dream Book?`}
        confirmLabel="Delete Card"
        onConfirm={confirmDeleteCard}
        onCancel={() => setDeleteCardTarget(null)}
      />

      <ConfirmModal
        open={Boolean(deletePageTarget)}
        title="Delete Dream Book Page?"
        message={`Deleting "${deletePageTarget?.title}" will also remove all dream cards on this page.`}
        confirmLabel="Delete Page"
        onConfirm={confirmDeletePage}
        onCancel={() => setDeletePageTarget(null)}
      />
    </div>
  );
};
