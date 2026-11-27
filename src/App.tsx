import React, { useState } from 'react';
import { BlogPreview } from './components/BlogPreview';
import { CodeViewer } from './components/CodeViewer';
import { SeoAuditPanel } from './components/SeoAuditPanel';
import { BloggerGuideModal } from './components/BloggerGuideModal';
import { BLOGGER_FULL_XML } from './data/bloggerTemplate';
import { FuturisticLogoS } from './components/FuturisticEmblems';
import { TkjCoverGallery } from './components/TkjCoverGallery';
import { AiSvgGenerator } from './components/AiSvgGenerator';
import { TKJ_COVER_COMBINATIONS } from './data/tkjCoverCombinations';
import {
  Smartphone,
  Tablet,
  Monitor,
  Sun,
  Moon,
  Download,
  Code2,
  Gauge,
  Eye,
  HelpCircle,
  Sparkles,
  Check,
  Copy,
  LayoutGrid,
  Wand2
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'preview' | 'covers' | 'svg-ai' | 'code' | 'audit'>('preview');
  const [deviceMode, setDeviceMode] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const [darkModePreview, setDarkModePreview] = useState<boolean>(true);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);
  const [copiedQuick, setCopiedQuick] = useState<boolean>(false);

  const handleDownloadXml = () => {
    const blob = new Blob([BLOGGER_FULL_XML], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'simonmurd-blogger-theme-seo-v3.xml';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleQuickCopy = () => {
    navigator.clipboard.writeText(BLOGGER_FULL_XML);
    setCopiedQuick(true);
    setTimeout(() => setCopiedQuick(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      
      {/* ========================================================
          TOP STUDIO CONTROL HEADER
          ======================================================== */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          
          {/* Studio Brand */}
          <div className="flex items-center gap-3">
            <FuturisticLogoS className="w-10 h-10" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-base tracking-tight text-white">SIMONMURD.COM</h1>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  Bento Ops v4.0
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Tema Blogger Bento Tech Hub, Network Ops &amp; Kurikulum TJKT
              </p>
            </div>
          </div>

          {/* Main Workspace Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-950 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'preview'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Eye className="w-4 h-4" />
              Live Preview
            </button>
            <button
              onClick={() => setActiveTab('covers')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'covers'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              {TKJ_COVER_COMBINATIONS.length} Cover TKJ
            </button>
            <button
              onClick={() => setActiveTab('svg-ai')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'svg-ai'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Wand2 className="w-4 h-4 text-cyan-300" />
              SVG AI Teori
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'code'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Code2 className="w-4 h-4" />
              Kode XML &amp; Widget
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'audit'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Gauge className="w-4 h-4" />
              Audit SEO &amp; Performa
            </button>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsGuideOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden sm:inline">Cara Pasang</span>
            </button>

            <button
              onClick={handleQuickCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
            >
              {copiedQuick ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{copiedQuick ? 'Tersalin' : 'Salin XML'}</span>
            </button>

            <button
              onClick={handleDownloadXml}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold shadow-md shadow-blue-500/25 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh .XML</span>
            </button>
          </div>

        </div>

        {/* Sub-bar for Preview Mode Controls (Device switcher, Theme switcher) */}
        {activeTab === 'preview' && (
          <div className="border-t border-slate-800/80 bg-slate-950/60 px-4 py-2">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
              
              {/* Device Selector */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 font-semibold mr-1">Simulasi Perangkat:</span>
                <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5">
                  <button
                    onClick={() => setDeviceMode('mobile')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
                      deviceMode === 'mobile' ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    Ponsel (390px)
                  </button>
                  <button
                    onClick={() => setDeviceMode('tablet')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
                      deviceMode === 'tablet' ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Tablet className="w-3.5 h-3.5" />
                    Tablet (768px)
                  </button>
                  <button
                    onClick={() => setDeviceMode('desktop')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
                      deviceMode === 'desktop' ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    Desktop (1240px)
                  </button>
                </div>
              </div>

              {/* Theme Mode Toggle (Light/Dark inside preview) */}
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Tampilan Tema Blog:</span>
                <button
                  onClick={() => setDarkModePreview(!darkModePreview)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white transition-colors"
                >
                  {darkModePreview ? (
                    <>
                      <Moon className="w-3.5 h-3.5 text-sky-400" />
                      <span>Network Ops Gelap</span>
                    </>
                  ) : (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-400" />
                      <span>Mode Terang</span>
                    </>
                  )}
                </button>
              </div>

            </div>
          </div>
        )}
      </header>

      {/* ========================================================
          WORKSPACE CONTENT AREA
          ======================================================== */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        
        {/* TAB 1: LIVE PREVIEW */}
        {activeTab === 'preview' && (
          <div className="flex justify-center w-full">
            {deviceMode === 'mobile' ? (
              /* Realistic Smartphone Shell */
              <div className="w-[390px] max-w-full my-4 rounded-[42px] border-[10px] border-slate-800 shadow-2xl bg-black overflow-hidden ring-1 ring-slate-700/50">
                {/* Phone Speaker & Camera Notch */}
                <div className="h-6 bg-slate-950 flex items-center justify-center relative">
                  <div className="w-20 h-4 bg-slate-900 rounded-full flex items-center justify-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-950" />
                  </div>
                </div>
                {/* Screen Scroll Area (transform isolates position:fixed inside bezel) */}
                <div className="relative h-[740px] [transform:translateZ(0)] overflow-hidden">
                  <div className="h-full overflow-y-auto">
                    <BlogPreview deviceMode="mobile" darkMode={darkModePreview} />
                  </div>
                </div>
                {/* Phone Bottom Home Bar */}
                <div className="h-4 bg-slate-950 flex items-center justify-center">
                  <div className="w-28 h-1 bg-slate-700 rounded-full" />
                </div>
              </div>
            ) : deviceMode === 'tablet' ? (
              /* Realistic Tablet Shell */
              <div className="w-[768px] max-w-full my-4 rounded-[28px] border-[12px] border-slate-800 shadow-2xl bg-black overflow-hidden ring-1 ring-slate-700/50">
                <div className="relative h-[780px] [transform:translateZ(0)] overflow-hidden">
                  <div className="h-full overflow-y-auto">
                    <BlogPreview deviceMode="tablet" darkMode={darkModePreview} />
                  </div>
                </div>
              </div>
            ) : (
              /* Full Responsive Desktop Screen */
              <div className="w-full rounded-2xl border border-slate-800 shadow-2xl overflow-hidden bg-slate-900">
                {/* Mock Browser Top Bar */}
                <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                  </div>
                  <div className="flex items-center gap-1.5 px-4 py-1 rounded-md bg-slate-900 text-slate-300 font-mono text-[11px] border border-slate-800">
                    <span className="text-emerald-400">https://</span>www.simonmurd.com
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium">Blogger Engine v3.0</div>
                </div>
                {/* Render Full Desktop Blog */}
                <BlogPreview deviceMode="desktop" darkMode={darkModePreview} />
              </div>
            )}
          </div>
        )}

        {/* TAB 2: TKJ COVER COMBINATIONS GALLERY */}
        {activeTab === 'covers' && (
          <TkjCoverGallery />
        )}

        {/* TAB 3: AI SVG THEORY DIAGRAM GENERATOR */}
        {activeTab === 'svg-ai' && (
          <AiSvgGenerator />
        )}

        {/* TAB 3: CODE VIEWER */}
        {activeTab === 'code' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-blue-950/20 border border-blue-900/40 text-xs text-blue-300 flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <strong>Siap Langsung Dipakai:</strong> Kode di bawah ini adalah file XML Blogger utuh yang telah dibersihkan dari script lama, divalidasi struktur XML-nya, serta dipersenjatai dengan Schema.org JSON-LD, OpenGraph, dan CSS modern yang responsif untuk ponsel pintar.
              </div>
            </div>

            <CodeViewer />
          </div>
        )}

        {/* TAB 4: AUDIT & PERFORMANCE */}
        {activeTab === 'audit' && (
          <SeoAuditPanel />
        )}

      </main>

      {/* Guide Modal */}
      <BloggerGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />

    </div>
  );
}
