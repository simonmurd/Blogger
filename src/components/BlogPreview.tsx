import React, { useState } from 'react';
import { SAMPLE_POSTS, CURRICULUM_DATA, PORTAL_LINKS, BlogPost } from '../data/blogData';
import {
  Search,
  Menu,
  X,
  Lock,
  ChevronRight,
  ChevronDown,
  Copy,
  Check,
  ExternalLink,
  BookOpen,
  Home,
  GraduationCap,
  Phone,
  Mail,
  Share2,
  Terminal,
  Network,
  Cpu,
  Layers,
  Sparkles,
  Printer,
  ChevronLeft
} from 'lucide-react';
import { SheetDeckPreview } from './SheetDeckPreview';
import { ActivityLabDeck } from './ActivityLabDeck';
import { FuturisticLogoS, FuturisticLogoSM } from './FuturisticEmblems';
import { buildMatchedArticleCoverSvg } from '../data/tkjCoverCombinations';
import {
  buildArticleSummaryMeta,
  buildWhatsAppShareUrl,
  extractArticleTocFromTexts,
  parseProseBlocks,
  InlineToken
} from '../utils/articlePro';

interface BlogPreviewProps {
  deviceMode: 'mobile' | 'tablet' | 'desktop';
  darkMode: boolean;
}

const renderTopicCoverSvg = (post: BlogPost, darkMode: boolean, isArticleHero = false) => {
  const { svgMarkup } = buildMatchedArticleCoverSvg(
    {
      title: post.title,
      bodyText: `${post.excerpt} ${post.content}`,
      category: post.category
    },
    { darkMode, cssVars: false }
  );
  const bgGrad = darkMode
    ? 'from-[#0b1326] via-[#0f1a33] to-[#0a1020] border-slate-800/90'
    : 'from-slate-100 via-sky-50/70 to-blue-50/70 border-slate-200/80';

  return (
    <div
      className={`relative w-full rounded-xl border bg-gradient-to-br overflow-hidden [&>svg]:w-full [&>svg]:h-full [&>svg]:block ${
        isArticleHero ? 'h-36 sm:h-44 mb-6' : 'h-28 mb-4'
      } ${bgGrad}`}
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
    />
  );
};

export const BlogPreview: React.FC<BlogPreviewProps> = ({ deviceMode, darkMode }) => {
  const [selectedPostId, setSelectedPostId] = useState<string>(SAMPLE_POSTS[0].id);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);
  const [activeAccordion, setActiveAccordion] = useState<string>('fase-e');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [shareFeedback, setShareFeedback] = useState<boolean>(false);
  const [showFullArticle, setShowFullArticle] = useState<boolean>(false);
  const [activePortalTab, setActivePortalTab] = useState<string>(PORTAL_LINKS[0].id);
  const [portalHighlighted, setPortalHighlighted] = useState<boolean>(false);
  const [cmdSearchOpen, setCmdSearchOpen] = useState<boolean>(false);
  const [cmdSearchDraft, setCmdSearchDraft] = useState<string>('');
  const portalCardRef = React.useRef<HTMLDivElement | null>(null);
  const cmdInputRef = React.useRef<HTMLInputElement | null>(null);

  const activePortal = PORTAL_LINKS.find(p => p.id === activePortalTab) || PORTAL_LINKS[0];
  const activePostIndex = Math.max(0, SAMPLE_POSTS.findIndex(p => p.id === selectedPostId));
  const activePost = SAMPLE_POSTS[activePostIndex] || SAMPLE_POSTS[0];
  const prevPost = activePostIndex > 0 ? SAMPLE_POSTS[activePostIndex - 1] : null;
  const nextPost = activePostIndex < SAMPLE_POSTS.length - 1 ? SAMPLE_POSTS[activePostIndex + 1] : null;

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdSearchOpen(prev => !prev);
      } else if (e.key === 'Escape') {
        setCmdSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  React.useEffect(() => {
    if (cmdSearchOpen) {
      setTimeout(() => cmdInputRef.current?.focus(), 40);
    }
  }, [cmdSearchOpen]);

  const scrollToSinglePortal = () => {
    setMobileDrawerOpen(false);
    setTimeout(() => {
      portalCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setPortalHighlighted(true);
      setTimeout(() => setPortalHighlighted(false), 1400);
    }, 80);
  };

  const filteredPosts = SAMPLE_POSTS.filter(post => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      post.title.toLowerCase().includes(query) ||
      post.category.toLowerCase().includes(query) ||
      post.tags.some(t => t.toLowerCase().includes(query)) ||
      post.excerpt.toLowerCase().includes(query)
    );
  });

  const toggleAccordion = (id: string) => {
    setActiveAccordion(prev => (prev === id ? '' : id));
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleSharePost = () => {
    const shareUrl = `https://www.simonmurd.com/${activePost.slug}.html`;
    navigator.clipboard?.writeText(shareUrl);
    setShareFeedback(true);
    setTimeout(() => setShareFeedback(false), 2500);
  };

  const openSpotlightKka = () => {
    setSelectedPostId('post-kka-xi');
    setSearchQuery('');
    setShowFullArticle(true);
  };

  // Architectural Network Ops Dark-First Color Tokens (60-30-10 discipline)
  const bgMain = darkMode ? 'bg-[#070b14] text-slate-100' : 'bg-[#f8fafc] text-slate-900';
  const bgSurface = darkMode
    ? 'bg-[#0f172a]/85 border-slate-800/90 backdrop-blur-xl'
    : 'bg-white/95 border-slate-200/90 backdrop-blur-xl';
  const bgCardAlt = darkMode ? 'bg-[#0b1120] border-slate-800' : 'bg-slate-50 border-slate-200';
  const textMain = darkMode ? 'text-slate-100' : 'text-slate-900';
  const textMuted = darkMode ? 'text-slate-400' : 'text-slate-500';
  const textAccent = darkMode ? 'text-sky-400' : 'text-blue-600';
  const headerBg = darkMode
    ? 'bg-[#070b14]/85 border-slate-800/90'
    : 'bg-white/85 border-slate-200/80';

  const architecturalBgStyle: React.CSSProperties = {
    backgroundImage: darkMode
      ? `radial-gradient(ellipse 75% 40% at 50% -5%, rgba(14, 165, 233, 0.16), transparent),
         linear-gradient(to right, rgba(148, 163, 184, 0.045) 1px, transparent 1px),
         linear-gradient(to bottom, rgba(148, 163, 184, 0.045) 1px, transparent 1px)`
      : `radial-gradient(ellipse 75% 40% at 50% -5%, rgba(37, 99, 235, 0.09), transparent),
         linear-gradient(to right, rgba(37, 99, 235, 0.035) 1px, transparent 1px),
         linear-gradient(to bottom, rgba(37, 99, 235, 0.035) 1px, transparent 1px)`,
    backgroundSize: '100% 100%, 44px 44px, 44px 44px'
  };

  const renderSidebarCards = (isGrid: boolean) => (
    <>
      {/* Instructor / Guru Profile + Single Unified 3-Tab Portal Siswa Card */}
      <div
        id="preview-portal-siswa-card"
        ref={portalCardRef}
        className={`p-5 rounded-2xl border shadow-sm transition-all duration-300 ${bgSurface} ${
          portalHighlighted ? 'ring-2 ring-sky-400 shadow-lg shadow-sky-500/20' : ''
        }`}
      >
        <div className="flex items-center gap-3.5 mb-3">
          <FuturisticLogoSM className="w-12 h-12" />
          <div>
            <h3 className={`font-display font-bold text-base leading-tight ${textMain}`}>Simon Murdani Yusuf</h3>
            <p className={`text-xs ${textMuted}`}>Pendidik TJKT &amp; Pemrograman</p>
          </div>
        </div>

        <p className={`text-xs mb-4 pb-4 border-b ${darkMode ? 'border-slate-800' : 'border-slate-200/70'} ${textMuted}`}>
          SMKN 1 Singkawang &middot; SMK Mudita &middot; Kurikulum Merdeka
        </p>

        {/* 3-Tab Portal Siswa Switcher */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold flex items-center gap-1.5 ${textMain}`}>
              <Lock className={`w-3.5 h-3.5 ${textAccent}`} />
              Portal Siswa
            </span>
            <span className={`text-[11px] ${textMuted}`}>Pilih Tautan</span>
          </div>

          <div className={`grid grid-cols-3 gap-1 p-1 rounded-xl border ${bgCardAlt}`}>
            {PORTAL_LINKS.map((portal) => {
              const isTabActive = activePortalTab === portal.id;
              return (
                <button
                  key={portal.id}
                  type="button"
                  onClick={() => setActivePortalTab(portal.id)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all duration-150 truncate ${
                    isTabActive
                      ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-sm'
                      : darkMode
                        ? 'text-slate-400 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {portal.tabLabel}
                </button>
              );
            })}
          </div>

          <div className="pt-1">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className={`text-xs font-bold ${textMain}`}>{activePortal.title}</span>
              <span className={`text-[11px] font-semibold ${textAccent}`}>
                {activePortal.badge}
              </span>
            </div>
            <p className={`text-xs leading-relaxed mb-3 ${textMuted}`}>
              {activePortal.description}
            </p>
            <a
              href={activePortal.url}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm shadow-blue-500/20 transition-all"
            >
              <span>Buka Portal {activePortal.tabLabel}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Categorized Curriculum Accordion Navigation */}
      <div className={`p-5 rounded-2xl border shadow-sm ${bgSurface}`}>
        <div className={`flex items-center justify-between pb-3 mb-2 border-b ${darkMode ? 'border-slate-800' : 'border-slate-200/70'}`}>
          <h3 className={`font-display text-sm font-bold flex items-center gap-2 ${textMain}`}>
            <GraduationCap className={`w-4 h-4 ${textAccent}`} />
            Kategori &amp; Kurikulum
          </h3>
          <span className={`text-[11px] font-semibold ${textMuted}`}>Fase E &amp; F</span>
        </div>

        <div className="space-y-0.5">
          {CURRICULUM_DATA.map((group) => {
            const isActive = activeAccordion === group.id;
            return (
              <div key={group.id} className={`border-b last:border-b-0 ${darkMode ? 'border-slate-800/80' : 'border-slate-100'}`}>
                <button
                  type="button"
                  onClick={() => toggleAccordion(group.id)}
                  className={`w-full py-2.5 px-1 flex items-center justify-between text-left text-xs font-bold transition-colors ${textMain} ${darkMode ? 'hover:text-sky-400' : 'hover:text-blue-600'}`}
                >
                  <span className="flex items-center gap-2">
                    <span>{group.icon}</span>
                    <span>{group.title}</span>
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      isActive ? `rotate-180 ${textAccent}` : 'text-slate-400'
                    }`}
                  />
                </button>

                {isActive && (
                  <div className="pl-6 pr-1 pb-3 pt-1 space-y-1 animate-fadeIn">
                    {group.items.map((item, i) => (
                      <a
                        key={i}
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className={`group flex items-center justify-between py-1.5 text-xs transition-colors ${textMuted} ${darkMode ? 'hover:text-sky-400' : 'hover:text-blue-600'}`}
                      >
                        <span className="truncate pr-2">{item.title}</span>
                        <span className="text-[10px] font-mono tabular-nums text-slate-400 shrink-0">
                          {item.tag}
                        </span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Motto & Direct Contact */}
      <div className={isGrid ? 'space-y-5' : 'space-y-5'}>
        <div className={`p-5 rounded-2xl border shadow-sm ${bgSurface}`}>
          <h4 className={`font-display text-xs font-bold mb-2 ${textMain}`}>
            Motto Pembelajaran
          </h4>
          <p className={`text-xs italic leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
            &ldquo;Memores acti prudentes future. Necessitas etiam timidos fortes facit. Nil volentibus arduum.&rdquo;
          </p>
          <p className={`text-[11px] mt-2 leading-relaxed ${textMuted}`}>
            Mengingat masa lalu, bijaksana di masa depan. Tidak ada yang sulit bagi mereka yang bertekad.
          </p>
        </div>

        <div className={`p-5 rounded-2xl border shadow-sm ${bgSurface}`}>
          <h4 className={`font-display text-xs font-bold mb-3 ${textMain}`}>
            Kontak Guru
          </h4>
          <div className={`space-y-2 text-xs ${textMuted}`}>
            <div className="flex items-center gap-2 tabular-nums">
              <Phone className={`w-3.5 h-3.5 shrink-0 ${textAccent}`} />
              <span>+62 852 5254 2414</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className={`w-3.5 h-3.5 shrink-0 ${textAccent}`} />
              <span>simonmurdani@gmail.com</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div
      style={architecturalBgStyle}
      className={`relative min-h-screen w-full transition-colors duration-200 ${bgMain} font-['Plus_Jakarta_Sans',sans-serif]`}
    >
      {/* Top Optical Reading Progress Hairline */}
      <div className="fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-400 z-50" />

      {/* ========================================================
          STICKY GLASSMORPHIC HEADER NAVBAR (3-ZONE CONTRACT)
          ======================================================== */}
      <header className={`sticky top-0 z-40 w-full backdrop-blur-xl border-b ${headerBg} transition-colors`}>
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            className="flex items-center gap-2.5 cursor-pointer text-left shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
            onClick={() => {
              setShowFullArticle(false);
              setSearchQuery('');
            }}
          >
            <FuturisticLogoS className="w-9 h-9" />
            <span className="font-display text-lg font-extrabold tracking-tight bg-gradient-to-r from-blue-500 via-sky-400 to-cyan-400 bg-clip-text text-transparent whitespace-nowrap">
              SIMONMURD
            </span>
          </button>

          {/* Desktop Search + Nav Links + Portal Dock */}
          {deviceMode === 'desktop' ? (
            <>
              <div className="flex-1 max-w-[230px] relative">
                <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${textMuted}`} />
                <input
                  type="text"
                  placeholder="Cari materi VLAN, VLSM..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (showFullArticle) setShowFullArticle(false);
                  }}
                  className={`w-full pl-8 pr-7 py-1.5 text-xs rounded-lg border outline-none transition-all ${
                    darkMode
                      ? 'bg-slate-900/90 border-slate-800 text-slate-100 placeholder-slate-500 focus:border-sky-500'
                      : 'bg-slate-100/80 border-slate-200 text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white'
                  }`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Hapus pencarian"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-200"
                  >
                    ✕
                  </button>
                )}
              </div>

              <nav className="flex items-center gap-5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setShowFullArticle(false);
                    setSearchQuery('');
                  }}
                  className={`relative py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    !showFullArticle && !searchQuery
                      ? textAccent
                      : `${textMuted} ${darkMode ? 'hover:text-white' : 'hover:text-slate-900'}`
                  }`}
                >
                  Beranda
                  {!showFullArticle && !searchQuery && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-blue-600 to-cyan-400" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('Koding');
                    setShowFullArticle(false);
                  }}
                  className={`py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    searchQuery === 'Koding'
                      ? textAccent
                      : `${textMuted} ${darkMode ? 'hover:text-white' : 'hover:text-slate-900'}`
                  }`}
                >
                  Koding
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('Cisco');
                    setShowFullArticle(false);
                  }}
                  className={`py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    searchQuery === 'Cisco'
                      ? textAccent
                      : `${textMuted} ${darkMode ? 'hover:text-white' : 'hover:text-slate-900'}`
                  }`}
                >
                  TJKT
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCmdSearchDraft(searchQuery);
                    setCmdSearchOpen(true);
                  }}
                  aria-label="Buka Pencarian Cepat Ctrl+K"
                  data-testid="preview-cmd-search-btn"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors ${
                    darkMode
                      ? 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-sky-500'
                      : 'bg-slate-100 border-slate-200 text-slate-700 hover:border-blue-500'
                  }`}
                >
                  <Search className="w-3 h-3" />
                  <span>Cari</span>
                  <kbd className={`px-1 py-0.5 rounded text-[9px] font-mono ${darkMode ? 'bg-slate-800 text-slate-400' : 'bg-white text-slate-500 border border-slate-200'}`}>
                    Ctrl K
                  </kbd>
                </button>
              </nav>

            </>
          ) : (
            /* Mobile / Tablet Header Controls */
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={scrollToSinglePortal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-sky-500 text-white text-xs font-bold shadow-sm shadow-blue-500/20"
              >
                <Lock className="w-3 h-3" />
                <span>Portal</span>
              </button>
              <button
                type="button"
                aria-label="Toggle Drawer"
                onClick={() => setMobileDrawerOpen(true)}
                className={`p-2 rounded-lg border transition-colors ${
                  darkMode ? 'border-slate-800 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Menu className={`w-5 h-5 ${textAccent}`} />
              </button>
            </div>
          )}
        </div>

        {/* Mobile Sub-Header Search Bar */}
        {deviceMode !== 'desktop' && (
          <div className="px-4 pb-3 pt-1">
            <div className="relative">
              <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${textMuted}`} />
              <input
                type="text"
                placeholder="Cari materi TJKT, Modul, Absen..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (showFullArticle) setShowFullArticle(false);
                }}
                className={`w-full pl-8 pr-7 py-1.5 text-xs rounded-lg border outline-none ${
                  darkMode
                    ? 'bg-slate-900 border-slate-800 text-white placeholder-slate-500 focus:border-sky-500'
                    : 'bg-slate-100 border-slate-200 text-slate-800 placeholder-slate-400 focus:border-blue-500'
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ========================================================
          MAIN BODY LAYOUT (BENTO STAGE + FEED / FOCUS READING)
          ======================================================== */}
      <div className={`max-w-6xl mx-auto ${deviceMode === 'mobile' ? 'px-3 py-4 pb-20' : deviceMode === 'tablet' ? 'px-4 py-6 pb-20' : 'px-4 py-7'}`}>

        {/* OPTION 3: BENTO COMMAND DECK (Shown on Homepage when not reading or searching) */}
        {!showFullArticle && !searchQuery && (
          <section className="mb-7 space-y-4">
            {/* Clean Full-Width NOC Command Center Hero (No Duplicate Portal Box) */}
            <div
              className={`relative ${deviceMode === 'mobile' ? 'p-4' : 'p-6 sm:p-7'} rounded-2xl border overflow-hidden transition-all ${
                darkMode
                  ? 'bg-gradient-to-br from-[#0d1527] via-[#0a1120] to-[#080d1a] border-slate-800/95 shadow-lg shadow-black/40'
                  : 'bg-gradient-to-br from-white via-slate-50 to-sky-50/60 border-slate-200/90 shadow-sm'
              }`}
            >
              {/* Optical NOC Corner Hairline Ticks */}
              <span aria-hidden="true" className={`pointer-events-none absolute top-3 left-3 w-3 h-3 border-t-[1.5px] border-l-[1.5px] rounded-tl-sm ${darkMode ? 'border-sky-400/50' : 'border-blue-500/40'}`} />
              <span aria-hidden="true" className={`pointer-events-none absolute bottom-3 right-3 w-3 h-3 border-b-[1.5px] border-r-[1.5px] rounded-br-sm ${darkMode ? 'border-cyan-400/50' : 'border-blue-500/40'}`} />

              {/* Subtle Network Topology Watermark */}
              <svg
                aria-hidden="true"
                className={`pointer-events-none absolute -right-10 -top-10 w-60 h-60 ${
                  darkMode ? 'text-sky-400/10' : 'text-blue-600/10'
                }`}
                viewBox="0 0 240 240"
                fill="none"
              >
                <circle cx="120" cy="120" r="88" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
                <circle cx="120" cy="120" r="54" stroke="currentColor" strokeWidth="1" />
                <path d="M40 120H200M120 40V200M64 64L176 176M176 64L64 176" stroke="currentColor" strokeWidth="0.75" />
                <circle cx="120" cy="66" r="3.5" fill="currentColor" />
                <circle cx="174" cy="120" r="3.5" fill="currentColor" />
                <circle cx="120" cy="174" r="3.5" fill="currentColor" />
                <circle cx="66" cy="120" r="3.5" fill="currentColor" />
              </svg>

              <div className="relative flex flex-wrap items-center gap-2 text-xs font-semibold mb-2">
                <span className={textAccent}>Kurikulum Merdeka 2026/2027</span>
                <span aria-hidden="true" className={textMuted}>&middot;</span>
                <span className={textMuted}>SMKN 1 Singkawang &amp; SMK Mudita</span>
              </div>

              <h1 className={`relative font-display ${deviceMode === 'mobile' ? 'text-xl' : 'text-2xl sm:text-3xl'} font-extrabold tracking-tight mb-2.5 leading-tight text-balance max-w-2xl ${textMain}`}>
                Eksplorasi{' '}
                <span className="bg-gradient-to-r from-blue-500 via-sky-400 to-cyan-400 bg-clip-text text-transparent">
                  Jaringan Komputer, Cisco &amp; Pemrograman Web
                </span>
              </h1>

              <p className={`relative ${deviceMode === 'mobile' ? 'text-xs mb-4' : 'text-xs sm:text-sm mb-5'} leading-relaxed max-w-2xl ${textMuted}`}>
                Bento Lab Hub siswa Teknik Jaringan Komputer &amp; Telekomunikasi. Akses modul CLI, praktikum subnetting, dan pantau nilai serta absensi kelas secara real-time.
              </p>

              <div className="relative flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSearchQuery('Cisco')}
                    className={`text-xs font-semibold ${deviceMode === 'mobile' ? 'px-2.5 py-1.5' : 'px-3.5 py-1.5'} rounded-lg border transition-all duration-150 ${
                      darkMode
                        ? 'bg-slate-900/90 border-slate-700/80 text-slate-200 hover:border-sky-500 hover:text-sky-300'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-blue-500 hover:text-blue-600'
                    }`}
                  >
                    Cisco Packet Tracer
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('Subnetting')}
                    className={`text-xs font-semibold ${deviceMode === 'mobile' ? 'px-2.5 py-1.5' : 'px-3.5 py-1.5'} rounded-lg border transition-all duration-150 ${
                      darkMode
                        ? 'bg-slate-900/90 border-slate-700/80 text-slate-200 hover:border-sky-500 hover:text-sky-300'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-blue-500 hover:text-blue-600'
                    }`}
                  >
                    VLSM Subnetting
                  </button>
                  <button
                    type="button"
                    onClick={openSpotlightKka}
                    className={`text-xs font-semibold ${deviceMode === 'mobile' ? 'px-2.5 py-1.5' : 'px-3.5 py-1.5'} rounded-lg border transition-all duration-150 ${
                      darkMode
                        ? 'bg-sky-500/15 border-sky-500/40 text-sky-300 hover:bg-sky-500/25'
                        : 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100'
                    }`}
                  >
                    Nilai &amp; Absen Live
                  </button>
                </div>

                {/* Compact Spotlight Live Sheet Action */}
                <button
                  type="button"
                  onClick={openSpotlightKka}
                  className={`text-left px-3.5 py-2 rounded-xl border transition-all flex items-center gap-2.5 ${
                    darkMode
                      ? 'bg-gradient-to-r from-blue-950/60 to-cyan-950/40 border-sky-500/35 hover:border-sky-400'
                      : 'bg-gradient-to-r from-blue-50 to-sky-50 border-blue-200 hover:border-blue-400'
                  }`}
                >
                  <Sparkles className={`w-3.5 h-3.5 shrink-0 ${textAccent}`} />
                  <div className="min-w-0">
                    <div className={`text-[10px] font-bold uppercase tracking-wider leading-none ${textAccent}`}>
                      Spotlight Live Sheet
                    </div>
                    <div className={`text-xs font-bold truncate mt-0.5 ${textMain}`}>
                      KKA XI TJKT &middot; Nilai &amp; Absensi
                    </div>
                  </div>
                  <ChevronRight className={`w-4 h-4 shrink-0 ${textAccent}`} />
                </button>
              </div>
            </div>

            {/* Second Bento Row: 3 Grade Learning Track Cards (Kelas X, XI, XII) */}
            <div className={`grid ${deviceMode === 'mobile' ? 'grid-cols-3 gap-2' : 'grid-cols-3 gap-4'}`}>
              <button
                type="button"
                onClick={() => {
                  setActiveAccordion('fase-e');
                  setSearchQuery('Dasar');
                }}
                className={`group text-left ${deviceMode === 'mobile' ? 'p-2.5' : 'p-4'} rounded-xl border transition-all duration-150 hover:-translate-y-0.5 ${bgSurface} ${
                  darkMode ? 'hover:border-sky-500/60' : 'hover:border-blue-400'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className={`font-mono text-[10px] font-bold uppercase tracking-wider ${textAccent}`}>
                    Fase E · X
                  </span>
                  <Cpu className={`w-3.5 h-3.5 ${textMuted} group-hover:${textAccent}`} />
                </div>
                <div className={`font-display ${deviceMode === 'mobile' ? 'text-xs' : 'text-sm'} font-bold leading-snug ${textMain}`}>
                  Kelas X TJKT
                </div>
                {deviceMode !== 'mobile' && (
                  <p className={`text-[11px] mt-1 ${textMuted}`}>
                    Dasar Kejuruan, Jaringan Dasar &amp; Koding Awal
                  </p>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveAccordion('fase-f-xi');
                  setSearchQuery('XI');
                }}
                className={`group text-left ${deviceMode === 'mobile' ? 'p-2.5' : 'p-4'} rounded-xl border transition-all duration-150 hover:-translate-y-0.5 ${bgSurface} ${
                  darkMode ? 'hover:border-sky-500/60' : 'hover:border-blue-400'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className={`font-mono text-[10px] font-bold uppercase tracking-wider ${textAccent}`}>
                    Fase F · XI
                  </span>
                  <Layers className={`w-3.5 h-3.5 ${textMuted}`} />
                </div>
                <div className={`font-display ${deviceMode === 'mobile' ? 'text-xs' : 'text-sm'} font-bold leading-snug ${textMain}`}>
                  Kelas XI TJKT
                </div>
                {deviceMode !== 'mobile' && (
                  <p className={`text-[11px] mt-1 ${textMuted}`}>
                    VLSM Subnetting, ASJ, Web XI &amp; Nilai KKA Live
                  </p>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveAccordion('fase-f-xii');
                  setSearchQuery('Cisco');
                }}
                className={`group text-left ${deviceMode === 'mobile' ? 'p-2.5' : 'p-4'} rounded-xl border transition-all duration-150 hover:-translate-y-0.5 ${bgSurface} ${
                  darkMode ? 'hover:border-sky-500/60' : 'hover:border-blue-400'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className={`font-mono text-[10px] font-bold uppercase tracking-wider ${textAccent}`}>
                    Fase F · XII
                  </span>
                  <Network className={`w-3.5 h-3.5 ${textMuted}`} />
                </div>
                <div className={`font-display ${deviceMode === 'mobile' ? 'text-xs' : 'text-sm'} font-bold leading-snug ${textMain}`}>
                  Kelas XII TJKT
                </div>
                {deviceMode !== 'mobile' && (
                  <p className={`text-[11px] mt-1 ${textMuted}`}>
                    Cisco VLAN, Trunking, AIJ Server &amp; Persiapan UKK
                  </p>
                )}
              </button>
            </div>
          </section>
        )}

        {/* GRID LAYOUT: Switch automatically between Bento Feed (Main 8 + Aside 4) and Full-Width Focus Reading Mode */}
        <div className={`grid gap-7 items-start ${deviceMode === 'desktop' && !showFullArticle ? 'grid-cols-12' : 'grid-cols-1'}`}>
          {/* ====================================================
              MAIN ARTICLES SECTION
              ==================================================== */}
          <main className={deviceMode === 'desktop' && !showFullArticle ? 'col-span-8 space-y-5' : 'space-y-6'}>
            {/* Search result indicator */}
            {searchQuery && (
              <div className={`px-4 py-3 rounded-xl border flex items-center justify-between text-xs ${bgSurface}`}>
                <span>
                  Hasil penelusuran: <strong>&ldquo;{searchQuery}&rdquo;</strong> ({filteredPosts.length} modul)
                </span>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className={`${textAccent} hover:underline font-semibold`}
                >
                  Reset filter
                </button>
              </div>
            )}

            {filteredPosts.length === 0 ? (
              <div className={`p-10 text-center rounded-2xl border ${bgSurface}`}>
                <p className={`text-sm ${textMuted}`}>Tidak ada materi yang cocok dengan pencarian Anda.</p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-4 text-xs font-semibold px-4 py-2 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-500 transition-colors"
                >
                  Tampilkan Semua Materi
                </button>
              </div>
            ) : showFullArticle ? (
              /* ================================================
                 FULL-WIDTH FOCUS READING MODE (ARTICLE VIEW)
                 ================================================ */
              (() => {
                const articleMeta = buildArticleSummaryMeta({
                  text: `${activePost.excerpt} ${activePost.content}`,
                  activityCount: activePost.activityDeck?.length || 0,
                  hasSheetDeck: Boolean(activePost.sheetDeck?.length)
                });
                const proseBlocks = parseProseBlocks(activePost.content);
                const parsedHeadings = proseBlocks
                  .filter((b): b is Extract<typeof proseBlocks[number], { kind: 'heading' }> => b.kind === 'heading')
                  .map(b => ({ id: b.id, text: b.text.replace(/:$/, '') }));
                const tocSections = extractArticleTocFromTexts({
                  headings: [
                    { id: 'sm-sec-overview', text: 'Konsep & Materi Inti' },
                    ...parsedHeadings
                  ],
                  hasSheets: Boolean(activePost.sheetDeck?.length),
                  activityCount: activePost.activityDeck?.length || 0,
                  hasCode: Boolean(activePost.codeSnippet)
                });
                const renderInlineTokens = (tokens: InlineToken[]) =>
                  tokens.map((tok, tIdx) => {
                    if (tok.kind === 'bold') {
                      return (
                        <strong key={tIdx} className={`font-bold ${textMain}`}>
                          {tok.value}
                        </strong>
                      );
                    }
                    if (tok.kind === 'code') {
                      return (
                        <code
                          key={tIdx}
                          className={`px-1.5 py-0.5 rounded font-mono text-[0.88em] border ${
                            darkMode
                              ? 'bg-sky-500/10 border-sky-500/25 text-sky-300'
                              : 'bg-blue-50 border-blue-200 text-blue-700'
                          }`}
                        >
                          {tok.value}
                        </code>
                      );
                    }
                    return <React.Fragment key={tIdx}>{tok.value}</React.Fragment>;
                  });
                const canonicalUrl = `https://www.simonmurd.com/${activePost.slug}.html`;
                const waShareHref = buildWhatsAppShareUrl(activePost.title, canonicalUrl);

                return (
                  <article className={`${deviceMode === 'mobile' ? 'p-4' : 'p-6 sm:p-8'} rounded-2xl border shadow-sm ${bgSurface} transition-all`}>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-1.5 text-xs font-semibold ${textMuted}`}>
                        <button
                          type="button"
                          onClick={() => setShowFullArticle(false)}
                          className={`hover:underline ${textMuted}`}
                        >
                          Beranda
                        </button>
                        <span aria-hidden="true">&rsaquo;</span>
                        <button
                          type="button"
                          onClick={() => {
                            setShowFullArticle(false);
                            setSearchQuery(activePost.category.split(' ')[0] || '');
                          }}
                          className={`hover:underline ${textMuted}`}
                        >
                          {activePost.category}
                        </button>
                        <span aria-hidden="true">&rsaquo;</span>
                        <span className={`${textAccent} truncate max-w-[240px] sm:max-w-xs`}>
                          {activePost.title}
                        </span>
                      </nav>

                      <button
                        type="button"
                        onClick={() => setShowFullArticle(false)}
                        className={`inline-flex items-center gap-1 text-xs font-bold hover:opacity-80 transition-opacity ${textAccent}`}
                      >
                        &larr; Kembali ke Bento Hub
                      </button>
                    </div>

                    <div className="max-w-3xl">
                      <div className={`flex flex-wrap items-center gap-2 mb-3 text-xs font-medium ${textMuted}`}>
                        <span className={`${textAccent} font-semibold`}>{activePost.category}</span>
                        <span aria-hidden="true">&middot;</span>
                        <span className="tabular-nums">{activePost.date}</span>
                        <span aria-hidden="true">&middot;</span>
                        <span>
                          {[articleMeta.readingLabel, ...articleMeta.summaryBadges].join(' · ')}
                        </span>
                      </div>

                      <h1 className={`font-display ${deviceMode === 'mobile' ? 'text-xl' : 'text-2xl sm:text-3xl'} font-bold tracking-tight mb-4 leading-tight text-balance ${textMain}`}>
                        {activePost.title}
                      </h1>

                      {/* Adaptive Content-Matched Topic Cover Hero (Dark & Light) */}
                      {renderTopicCoverSvg(activePost, darkMode, true)}

                      {/* Auto Table of Contents / Lompat Cepat */}
                      {tocSections.length >= 2 && (
                        <nav
                          aria-label="Lompat Cepat Materi"
                          className={`p-4 rounded-xl border mb-6 text-xs ${bgCardAlt}`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2.5">
                            <div className={`font-bold flex items-center gap-1.5 ${textMain}`}>
                              <BookOpen className={`w-3.5 h-3.5 ${textAccent}`} />
                              <span>Lompat Cepat Materi</span>
                            </div>
                            <span className={`font-mono text-[10px] ${textMuted}`}>
                              {tocSections.length} bagian
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {tocSections.map((sec) => (
                              <a
                                key={sec.id}
                                href={`#${sec.id}`}
                                onClick={(e) => {
                                  e.preventDefault();
                                  document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                }}
                                className={`px-2.5 py-1 rounded-lg border font-semibold transition-colors ${
                                  sec.kind === 'sheets' || sec.kind === 'activities'
                                    ? darkMode
                                      ? 'bg-slate-900 border-sky-500/40 text-sky-400 hover:border-sky-400'
                                      : 'bg-white border-blue-200 text-blue-600 hover:border-blue-400'
                                    : darkMode
                                      ? 'bg-slate-900 border-slate-800 text-slate-300 hover:border-sky-500/50'
                                      : 'bg-white border-slate-200 text-slate-700 hover:border-blue-400'
                                }`}
                              >
                                {sec.label}
                              </a>
                            ))}
                          </div>
                        </nav>
                      )}

                      <div id="sm-sec-overview">
                        <p className={`text-sm sm:text-base leading-relaxed text-justify mb-6 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                          {activePost.excerpt}
                        </p>

                        {/* Structured Body Content (Headings, Lists, Bold, Code) */}
                        <div className="space-y-4 text-sm sm:text-base leading-relaxed">
                          {proseBlocks.map((block, idx) => {
                            if (block.kind === 'heading') {
                              return (
                                <h3
                                  key={idx}
                                  id={block.id}
                                  className={`font-display text-base sm:text-lg font-bold pt-2 border-l-2 pl-3 ${
                                    darkMode ? 'border-sky-400 text-slate-100' : 'border-blue-600 text-slate-900'
                                  }`}
                                >
                                  {block.text}
                                </h3>
                              );
                            }
                            if (block.kind === 'ul') {
                              return (
                                <ul
                                  key={idx}
                                  className={`list-disc pl-5 space-y-1.5 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}
                                >
                                  {block.items.map((itemTokens, iIdx) => (
                                    <li key={iIdx}>{renderInlineTokens(itemTokens)}</li>
                                  ))}
                                </ul>
                              );
                            }
                            if (block.kind === 'ol') {
                              return (
                                <ol
                                  key={idx}
                                  className={`list-decimal pl-5 space-y-1.5 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}
                                >
                                  {block.items.map((itemTokens, iIdx) => (
                                    <li key={iIdx}>{renderInlineTokens(itemTokens)}</li>
                                  ))}
                                </ol>
                              );
                            }
                            return (
                              <p key={idx} className={`text-justify ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                                {renderInlineTokens(block.tokens)}
                              </p>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Full-Width Live Interactive Google Sheets Data Deck */}
                    {activePost.sheetDeck && (
                      <div id="sm-sec-sheets" className="my-6">
                        <SheetDeckPreview tabs={activePost.sheetDeck} darkMode={darkMode} compact={deviceMode === 'mobile'} />
                      </div>
                    )}

                    {/* Auto Activity Cards & Tombol Aksi */}
                    {activePost.activityDeck && activePost.activityDeck.length > 0 && (
                      <div id="sm-sec-activities">
                        <ActivityLabDeck
                          activities={activePost.activityDeck}
                          darkMode={darkMode}
                          compact={deviceMode === 'mobile'}
                        />
                      </div>
                    )}

                    {/* Full-Width Obsidian Terminal Block */}
                    {activePost.codeSnippet && (
                      <div id="sm-sec-code" className="my-6 rounded-xl overflow-hidden border border-slate-800 shadow-lg max-w-4xl">
                        <div className="flex items-center justify-between px-4 py-2.5 bg-[#0b1120] text-slate-300 border-b border-slate-800/90 text-xs font-mono">
                          <span className="flex items-center gap-2">
                            <Terminal className="w-3.5 h-3.5 text-sky-400" />
                            <span className="font-semibold text-slate-200">{activePost.codeSnippet.language.toUpperCase()} CLI</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(activePost.codeSnippet!.code)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800/90 hover:bg-slate-700 text-[11px] text-slate-100 transition-colors"
                          >
                            {copiedCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            {copiedCode ? 'Tersalin' : 'Salin Kode'}
                          </button>
                        </div>
                        <pre className="p-4 bg-[#070b14] text-slate-200 font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed">
                          <code>{activePost.codeSnippet.code}</code>
                        </pre>
                      </div>
                    )}

                    {/* Article Footer Toolbar (Salin Tautan, Bagikan WA, Cetak/PDF) */}
                    <div className={`mt-8 pt-6 border-t flex flex-wrap items-center justify-between gap-4 ${darkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
                      <div className={`flex flex-wrap items-center gap-2.5 text-xs ${textMuted}`}>
                        {activePost.tags.map((tag, i) => (
                          <span key={i} className={`transition-colors ${darkMode ? 'hover:text-sky-400' : 'hover:text-blue-600'}`}>
                            #{tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleSharePost}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                            darkMode
                              ? 'border-slate-800 hover:bg-slate-800 text-slate-200'
                              : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          {shareFeedback ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                              Tautan Disalin
                            </>
                          ) : (
                            <>
                              <Copy className={`w-3.5 h-3.5 ${textAccent}`} />
                              Salin Tautan
                            </>
                          )}
                        </button>
                        <a
                          href={waShareHref}
                          target="_blank"
                          rel="noreferrer"
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                            darkMode
                              ? 'border-emerald-500/35 text-emerald-400 hover:bg-emerald-500/10'
                              : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                          }`}
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          Bagikan WA
                        </a>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                            darkMode
                              ? 'border-slate-800 hover:bg-slate-800 text-slate-200'
                              : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <Printer className={`w-3.5 h-3.5 ${textAccent}`} />
                          Cetak / PDF
                        </button>
                      </div>
                    </div>

                    {/* Author Credential Card */}
                    <div className={`mt-5 p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${bgCardAlt}`}>
                      <div className="flex items-center gap-3">
                        <FuturisticLogoSM className="w-10 h-10 shrink-0" />
                        <div>
                          <div className={`font-display text-xs sm:text-sm font-bold ${textMain}`}>
                            Simon Murdani Yusuf &middot; Pendidik TJKT
                          </div>
                          <div className={`text-[11px] ${textMuted}`}>
                            Kurikulum Merdeka SMKN 1 Singkawang &amp; SMK Mudita &middot; Materi &amp; LKPD Terverifikasi
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowFullArticle(false)}
                        className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-sky-500 text-white text-xs font-bold shadow-sm hover:opacity-95"
                      >
                        Semua Modul &rarr;
                      </button>
                    </div>

                    {/* Next / Previous Module Pager */}
                    {(prevPost || nextPost) && (
                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {prevPost ? (
                          <button
                            type="button"
                            onClick={() => setSelectedPostId(prevPost.id)}
                            className={`text-left p-3.5 rounded-xl border transition-colors ${bgCardAlt} ${
                              darkMode ? 'hover:border-sky-500/50' : 'hover:border-blue-400'
                            }`}
                          >
                            <div className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${textAccent}`}>
                              <ChevronLeft className="w-3 h-3" />
                              Materi Sebelumnya
                            </div>
                            <div className={`text-xs font-bold mt-1 line-clamp-1 ${textMain}`}>{prevPost.title}</div>
                          </button>
                        ) : <div />}
                        {nextPost && (
                          <button
                            type="button"
                            onClick={() => setSelectedPostId(nextPost.id)}
                            className={`text-right p-3.5 rounded-xl border transition-colors ${bgCardAlt} ${
                              darkMode ? 'hover:border-sky-500/50' : 'hover:border-blue-400'
                            }`}
                          >
                            <div className={`text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 ${textAccent}`}>
                              Materi Berikutnya
                              <ChevronRight className="w-3 h-3" />
                            </div>
                            <div className={`text-xs font-bold mt-1 line-clamp-1 ${textMain}`}>{nextPost.title}</div>
                          </button>
                        )}
                      </div>
                    )}
                  </article>
                );
              })()
            ) : (
              /* ================================================
                 8-POST RESPONSIVE MODULE BENTO FEED GRID (2x4 / BALANCED)
                 ================================================ */
              (() => {
                const isGridTwoCol = deviceMode !== 'mobile';
                const regularIndices = filteredPosts
                  .map((p, idx) => ({ idx, isFeatured: Boolean(p.sheetDeck) && isGridTwoCol }))
                  .filter((item) => !item.isFeatured)
                  .map((item) => item.idx);
                const orphanBalanceIdx =
                  isGridTwoCol && regularIndices.length > 1 && regularIndices.length % 2 === 1
                    ? regularIndices[regularIndices.length - 1]
                    : -1;

                return (
                  <div className="space-y-3">
                    {!searchQuery && (
                      <div className={`flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] ${textMuted}`}>
                        <span className="font-semibold">
                          Feed Beranda · Menampilkan {filteredPosts.length} Postingan Terbaru
                        </span>
                        <span className="font-mono">
                          Standar Blogger: 8 post / halaman
                        </span>
                      </div>
                    )}
                    <div className={`grid gap-5 ${isGridTwoCol ? 'grid-cols-2' : 'grid-cols-1'}`}>
                      {filteredPosts.map((post, postIdx) => {
                        const isFeaturedWide = Boolean(post.sheetDeck) && isGridTwoCol;
                        const isBalancedWide = postIdx === orphanBalanceIdx;
                        const spanFullRow = isFeaturedWide || isBalancedWide;
                        return (
                          <article
                            key={post.id}
                            className={`${spanFullRow ? 'col-span-2' : ''} relative flex flex-col justify-between ${deviceMode === 'mobile' ? 'p-4' : 'p-5 sm:p-6'} rounded-2xl border overflow-hidden transition-all duration-200 hover:-translate-y-0.5 ${bgSurface} ${
                              darkMode ? 'hover:border-sky-500/40 hover:shadow-lg hover:shadow-black/40' : 'hover:border-blue-300 hover:shadow-md hover:shadow-blue-500/5'
                            } group`}
                          >
                            <div className="pointer-events-none absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-blue-500/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />

                            <div>
                              {/* Auto-generated Adaptive Topic Vector Cover Art */}
                              {renderTopicCoverSvg(post, darkMode)}

                              {/* Clean Unboxed Metadata */}
                              <div className={`flex flex-wrap items-center gap-2 mb-2 text-xs font-medium ${textMuted}`}>
                                <span className={`${textAccent} font-semibold`}>{post.category}</span>
                                <span aria-hidden="true">&middot;</span>
                                <span className="tabular-nums">{post.date}</span>
                                <span aria-hidden="true">&middot;</span>
                                <span>{post.readTime}</span>
                              </div>

                              <h2
                                onClick={() => {
                                  setSelectedPostId(post.id);
                                  setShowFullArticle(true);
                                }}
                                className={`font-display ${
                                  deviceMode === 'mobile'
                                    ? 'text-lg'
                                    : spanFullRow
                                      ? 'text-xl sm:text-2xl'
                                      : 'text-lg sm:text-xl'
                                } font-bold tracking-tight mb-2 cursor-pointer transition-colors leading-snug text-balance ${textMain} ${
                                  darkMode ? 'group-hover:text-sky-400' : 'group-hover:text-blue-600'
                                }`}
                              >
                                {post.title}
                              </h2>

                              <p className={`text-xs sm:text-sm leading-relaxed mb-4 ${textMuted}`}>
                                {post.excerpt}
                              </p>

                              {post.sheetDeck && (
                                <div className="mb-4">
                                  <SheetDeckPreview tabs={post.sheetDeck} darkMode={darkMode} compact={deviceMode === 'mobile'} />
                                </div>
                              )}
                            </div>

                            <div className={`flex items-center justify-between pt-3.5 border-t text-xs ${darkMode ? 'border-slate-800/80' : 'border-slate-100'}`}>
                              <div className={`flex flex-wrap gap-2 ${textMuted}`}>
                                {post.tags.slice(0, 2).map((tag, idx) => (
                                  <span key={idx} className="text-[11px] font-medium">
                                    #{tag}
                                  </span>
                                ))}
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedPostId(post.id);
                                  setShowFullArticle(true);
                                }}
                                className={`inline-flex items-center gap-1 font-bold ${textAccent} group-hover:translate-x-1 transition-transform whitespace-nowrap shrink-0`}
                              >
                                Buka Modul
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                );
              })()
            )}
          </main>

          {/* ====================================================
              SIDEBAR SECTION (Sticky right column on Feed, or 3-col Bento below in Focus Mode)
              ==================================================== */}
          <aside
            className={
              showFullArticle
                ? deviceMode === 'desktop'
                  ? 'grid grid-cols-3 gap-5 items-start pt-2'
                  : 'space-y-4'
                : deviceMode === 'desktop'
                  ? 'col-span-4 space-y-5 sticky top-24'
                  : 'space-y-4'
            }
          >
            {renderSidebarCards(showFullArticle && deviceMode === 'desktop')}
          </aside>
        </div>
      </div>

      {/* ========================================================
          MOBILE BOTTOM QUICK NAVIGATION BAR
          ======================================================== */}
      {deviceMode !== 'desktop' && (
        <div
          className={`fixed bottom-0 left-0 right-0 z-40 h-14 border-t backdrop-blur-xl flex items-center justify-around px-2 ${
            darkMode ? 'bg-[#070b14]/90 border-slate-800' : 'bg-white/90 border-slate-200'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setShowFullArticle(false);
              setSearchQuery('');
            }}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
              !showFullArticle && !searchQuery ? textAccent : textMuted
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Beranda</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileDrawerOpen(true);
              setActiveAccordion('fase-f-xi');
            }}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${textMuted}`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Materi</span>
          </button>

          <button
            type="button"
            onClick={scrollToSinglePortal}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${textAccent}`}
          >
            <Lock className="w-4 h-4" />
            <span>Portal</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${textMuted}`}
          >
            <Menu className="w-4 h-4" />
            <span>Menu</span>
          </button>
        </div>
      )}

      {/* ========================================================
          MOBILE OFFCANVAS DRAWER
          ======================================================== */}
      {mobileDrawerOpen && (
        <>
          <div
            onClick={() => setMobileDrawerOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 animate-fadeIn"
          />
          <div
            className={`fixed top-0 bottom-0 left-0 w-80 max-w-[85vw] z-50 shadow-2xl flex flex-col ${
              darkMode ? 'bg-[#0b1120] text-white' : 'bg-white text-slate-900'
            } animate-slideRight`}
          >
            <div className={`p-4 border-b flex items-center justify-between ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <div className="flex items-center gap-2.5">
                <FuturisticLogoS className="w-8 h-8" />
                <span className="font-display font-bold text-sm tracking-tight">SIMONMURD</span>
              </div>
              <button
                type="button"
                aria-label="Tutup menu"
                onClick={() => setMobileDrawerOpen(false)}
                className={`p-1.5 rounded-lg ${darkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1 space-y-5">
              <div>
                <div className={`text-xs font-bold mb-2 ${textMuted}`}>Navigasi Utama</div>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={scrollToSinglePortal}
                    className={`w-full text-left py-2 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 ${darkMode ? 'bg-sky-500/10 text-sky-300 hover:bg-sky-500/20' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'}`}
                  >
                    <Lock className={`w-4 h-4 ${textAccent}`} />
                    Portal Siswa (SMKN 1 · LKPD · Mudita)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowFullArticle(false);
                      setSearchQuery('');
                      setMobileDrawerOpen(false);
                    }}
                    className={`w-full text-left py-2 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 ${darkMode ? 'hover:bg-slate-800' : 'hover:bg-blue-50'}`}
                  >
                    <Home className={`w-4 h-4 ${textAccent}`} />
                    Beranda
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('Koding');
                      setShowFullArticle(false);
                      setMobileDrawerOpen(false);
                    }}
                    className={`w-full text-left py-2 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 ${darkMode ? 'hover:bg-slate-800' : 'hover:bg-blue-50'}`}
                  >
                    <BookOpen className={`w-4 h-4 ${textAccent}`} />
                    Koding &amp; KKA XI
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('Cisco');
                      setShowFullArticle(false);
                      setMobileDrawerOpen(false);
                    }}
                    className={`w-full text-left py-2 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 ${darkMode ? 'hover:bg-slate-800' : 'hover:bg-blue-50'}`}
                  >
                    <GraduationCap className={`w-4 h-4 ${textAccent}`} />
                    TJKT &amp; Cisco Packet Tracer
                  </button>
                </div>
              </div>

              <div>
                <div className={`text-xs font-bold mb-2 ${textMuted}`}>Kurikulum &amp; Materi</div>
                <div className={`space-y-1 border rounded-xl p-2 ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                  {CURRICULUM_DATA.map((group) => {
                    const isActive = activeAccordion === group.id;
                    return (
                      <div key={group.id} className={`border-b last:border-b-0 ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                        <button
                          type="button"
                          onClick={() => toggleAccordion(group.id)}
                          className="w-full py-2 px-1 flex items-center justify-between text-xs font-bold text-left"
                        >
                          <span className="flex items-center gap-1.5">
                            <span>{group.icon}</span>
                            <span>{group.title}</span>
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform ${
                              isActive ? `rotate-180 ${textAccent}` : 'text-slate-400'
                            }`}
                          />
                        </button>
                        {isActive && (
                          <div className="pl-5 pb-2 pt-1 space-y-1">
                            {group.items.map((sub, i) => (
                              <a
                                key={i}
                                href={sub.url}
                                target="_blank"
                                rel="noreferrer"
                                className={`block py-1 text-xs ${textMuted} ${darkMode ? 'hover:text-sky-400' : 'hover:text-blue-600'}`}
                              >
                                {sub.title}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className={`pt-2 text-xs space-y-1 ${textMuted}`}>
                <div className="tabular-nums">WA: +62 852 5254 2414</div>
                <div>Email: simonmurdani@gmail.com</div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Quick Command Search Modal (Ctrl+K) */}
      {cmdSearchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pencarian Cepat Materi"
          onClick={() => setCmdSearchOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden ${
              darkMode ? 'bg-[#0b1120] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSearchQuery(cmdSearchDraft);
                setShowFullArticle(false);
                setCmdSearchOpen(false);
              }}
              className={`flex items-center gap-2.5 px-4 py-3 border-b ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}
            >
              <Search className={`w-4 h-4 shrink-0 ${textAccent}`} />
              <input
                ref={cmdInputRef}
                type="search"
                value={cmdSearchDraft}
                onChange={(e) => setCmdSearchDraft(e.target.value)}
                placeholder="Cari VLAN, KKA, Subnetting, Absen..."
                className="flex-1 bg-transparent text-sm outline-none"
              />
              <button
                type="submit"
                className="px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold"
              >
                Cari
              </button>
              <button
                type="button"
                onClick={() => setCmdSearchOpen(false)}
                className={`px-2 py-1 rounded-md text-[10px] font-mono border ${darkMode ? 'border-slate-700 text-slate-400' : 'border-slate-200 text-slate-500'}`}
              >
                ESC
              </button>
            </form>
            <div className="p-4 space-y-2.5">
              <div className={`text-[11px] font-bold uppercase tracking-wider ${textMuted}`}>
                Pintasan Topik Populer
              </div>
              <div className="flex flex-wrap gap-2">
                {['Cisco', 'Koding', 'Subnetting', 'Fiber', 'Absen', 'DDPK'].map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => {
                      setSearchQuery(topic);
                      setShowFullArticle(false);
                      setCmdSearchOpen(false);
                    }}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      darkMode
                        ? 'bg-slate-900 border-slate-800 text-slate-200 hover:border-sky-500'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-500'
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pro 3-Column Site Footer */}
      <footer className={`mt-12 border-t ${darkMode ? 'border-slate-800/80' : 'border-slate-200/80'} ${textMuted}`}>
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className={`grid gap-6 mb-6 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'}`}>
            <div>
              <div className={`font-display font-extrabold text-sm mb-2 ${textMain}`}>SIMONMURD.COM</div>
              <p className="text-xs leading-relaxed">
                Portal pembelajaran TJKT Kurikulum Merdeka bersama Simon Murdani Yusuf untuk siswa SMKN 1 Singkawang &amp; SMK Mudita.
              </p>
            </div>
            <div>
              <div className={`font-display font-bold text-xs uppercase tracking-wider mb-2.5 ${textMain}`}>Jalur Kurikulum</div>
              <ul className="space-y-1.5 text-xs">
                <li>
                  <button type="button" onClick={() => { setSearchQuery('Dasar'); setShowFullArticle(false); }} className="hover:text-sky-400">
                    Fase E &middot; Kelas X TJKT
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => { setSearchQuery('XI'); setShowFullArticle(false); }} className="hover:text-sky-400">
                    Fase F &middot; Kelas XI TJKT
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => { setSearchQuery('Cisco'); setShowFullArticle(false); }} className="hover:text-sky-400">
                    Fase F &middot; Kelas XII TJKT
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <div className={`font-display font-bold text-xs uppercase tracking-wider mb-2.5 ${textMain}`}>Akses &amp; Kontak</div>
              <ul className="space-y-1.5 text-xs">
                <li>
                  <button type="button" onClick={() => setCmdSearchOpen(true)} className="hover:text-sky-400">
                    Pencarian Cepat (Ctrl+K)
                  </button>
                </li>
                <li>simonmurdani@gmail.com</li>
                <li className="tabular-nums">WA: +62 852 5254 2414</li>
              </ul>
            </div>
          </div>
          <div className={`pt-4 border-t flex flex-wrap items-center justify-between gap-2 text-[11px] ${darkMode ? 'border-slate-800/80' : 'border-slate-200/80'}`}>
            <span>&copy; {new Date().getFullYear()} SIMONMURD.COM &middot; Simon Murdani Yusuf</span>
            <span>SMKN 1 Singkawang &amp; SMK Mudita &middot; Network Ops Bento v4</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
