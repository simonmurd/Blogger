import React, { useState } from 'react';
import { BLOGGER_FULL_XML, OPTIMIZED_SIDEBAR_SNIPPET, SEO_HEAD_SNIPPET } from '../data/bloggerTemplate';
import { Copy, Check, Download, FileCode, Layout, Sparkles } from 'lucide-react';

export const CodeViewer: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'full' | 'sidebar' | 'seo'>('full');
  const [copied, setCopied] = useState<boolean>(false);

  const getActiveCode = () => {
    switch (activeTab) {
      case 'full':
        return BLOGGER_FULL_XML;
      case 'sidebar':
        return OPTIMIZED_SIDEBAR_SNIPPET;
      case 'seo':
        return SEO_HEAD_SNIPPET;
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getActiveCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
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

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl text-slate-200">
      
      {/* Code Header Controls */}
      <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        
        {/* Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('full')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'full' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            Tema Lengkap (XML)
          </button>
          <button
            onClick={() => setActiveTab('sidebar')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'sidebar' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layout className="w-3.5 h-3.5" />
            Widget Sidebar Accordion
          </button>
          <button
            onClick={() => setActiveTab('seo')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'seo' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            SEO &amp; Schema &lt;head&gt;
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {activeTab === 'full' && (
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              Unduh .XML
            </button>
          )}

          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Tersalin ke Clipboard!' : 'Salin Kode'}
          </button>
        </div>
      </div>

      {/* Info notice bar */}
      <div className="px-4 py-2 bg-slate-950/60 border-b border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
        <div>
          {activeTab === 'full' && '💡 Salin seluruh kode XML Simonmurd ini ke Blogger: Tema > Edit HTML, lalu setel Number of posts on main page = 8 di Setelan > Postingan.'}
          {activeTab === 'sidebar' && '💡 Kode modular ini siap dipakai di widget Tata Letak (Layout) Blogger bertipe HTML/JavaScript.'}
          {activeTab === 'seo' && '💡 Bagian <head> ini telah dioptimalkan dengan title dinamis, canonical URL, preconnect font, dan Schema.org JSON-LD.'}
        </div>
        <span className="font-mono text-slate-500 text-[10px]">
          {getActiveCode().split('\n').length} baris
        </span>
      </div>

      {/* Code Display Area */}
      <div className="relative max-h-[580px] overflow-auto p-4 font-mono text-xs leading-relaxed selection:bg-blue-600 selection:text-white">
        <pre className="text-slate-300">
          <code>{getActiveCode()}</code>
        </pre>
      </div>

    </div>
  );
};
