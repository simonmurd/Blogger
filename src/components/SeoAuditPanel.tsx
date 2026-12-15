import React from 'react';
import { SEO_CHECKLIST } from '../data/blogData';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Zap,
  Smartphone,
  Search,
  ShieldCheck,
  TrendingUp,
  FileCode,
  Gauge
} from 'lucide-react';

export const SeoAuditPanel: React.FC = () => {
  return (
    <div className="space-y-6">
      
      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* SEO Score */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">SEO Score</span>
            <Search className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">98<span className="text-sm font-normal text-slate-400">/100</span></div>
          <div className="text-[11px] text-emerald-400 font-semibold mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Schema JSON-LD &amp; Dynamic Meta
          </div>
          <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-emerald-500/10 rounded-full blur-xl" />
        </div>

        {/* Mobile-Friendly Score */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Mobile UX</span>
            <Smartphone className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">100<span className="text-sm font-normal text-slate-400">/100</span></div>
          <div className="text-[11px] text-cyan-400 font-semibold mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Bottom Bar + Tap Targets 48px+
          </div>
          <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-cyan-500/10 rounded-full blur-xl" />
        </div>

        {/* Performance / Core Web Vitals */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">PageSpeed</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">96<span className="text-sm font-normal text-slate-400">/100</span></div>
          <div className="text-[11px] text-amber-400 font-semibold mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Zero jQuery 1.4.2 &amp; No Eval
          </div>
          <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-amber-500/10 rounded-full blur-xl" />
        </div>

        {/* Core Architecture */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Standar Tema</span>
            <ShieldCheck className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">Blogger v3</div>
          <div className="text-[11px] text-blue-400 font-semibold mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            100% Valid XML Blogger Standard
          </div>
          <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-blue-500/10 rounded-full blur-xl" />
        </div>

      </div>

      {/* Comparison: Old 2012 Theme vs Optimized 2026 Theme */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-200 mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-blue-400" />
          Perbandingan Detail: Tema Lama (2012) vs Tema Baru (2026)
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 px-3 font-bold">Aspek Optimasi</th>
                <th className="py-2.5 px-3 font-bold text-red-400">Tema Sebelumnya (London Creative 2012)</th>
                <th className="py-2.5 px-3 font-bold text-emerald-400">Tema Baru (Simonmurd Futuristic v3)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              <tr>
                <td className="py-3 px-3 font-semibold text-white">Layout &amp; Responsivitas</td>
                <td className="py-3 px-3 text-red-300 flex items-center gap-1.5">
                  <XCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  Lebar kaku 960px (Fixed Width), terpotong di layar ponsel, tidak responsive.
                </td>
                <td className="py-3 px-3 text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  100% Fluid CSS Grid &amp; Flexbox, mobile bottom-bar, dan offcanvas drawer.
                </td>
              </tr>

              <tr>
                <td className="py-3 px-3 font-semibold text-white">Navigasi Sidebar Kurikulum</td>
                <td className="py-3 px-3 text-red-300 flex items-center gap-1.5">
                  <XCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  Daftar memanjang 30+ link campur aduk tanpa hierarki, scroll sangat melelahkan di HP.
                </td>
                <td className="py-3 px-3 text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  Accordion interaktif per Fase (Fase E X, Fase F XI, Fase F XII, Absensi &amp; UKK).
                </td>
              </tr>

              <tr>
                <td className="py-3 px-3 font-semibold text-white">Performa &amp; Library JavaScript</td>
                <td className="py-3 px-3 text-red-300 flex items-center gap-1.5">
                  <XCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  Script eval() terobfuskasi &amp; jQuery 1.4.2 usang tahun 2010 (penyebab lag render).
                </td>
                <td className="py-3 px-3 text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  Pure Modern Vanilla JS (0 external library, ukuran di bawah 2 KB, eksekusi instan).
                </td>
              </tr>

              <tr>
                <td className="py-3 px-3 font-semibold text-white">SEO Title &amp; Meta Description</td>
                <td className="py-3 px-3 text-red-300 flex items-center gap-1.5">
                  <XCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  Hanya tag statis dasar, rentan duplikasi judul halaman pada indeks Google Search.
                </td>
                <td className="py-3 px-3 text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  Dynamic SEO Title conditional tag (Index, Item, Error 404) + Canonical URL.
                </td>
              </tr>

              <tr>
                <td className="py-3 px-3 font-semibold text-white">Structured Data (Schema.org)</td>
                <td className="py-3 px-3 text-red-300 flex items-center gap-1.5">
                  <XCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  Tidak ada data terstruktur JSON-LD sama sekali.
                </td>
                <td className="py-3 px-3 text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  JSON-LD WebSite (SearchAction), Person (Simon Murdani), &amp; BlogPosting.
                </td>
              </tr>

              <tr>
                <td className="py-3 px-3 font-semibold text-white">Tombol Portal Siswa &amp; Presensi</td>
                <td className="py-3 px-3 text-red-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  Hanya link teks kecil di header biasa, sering terlewat oleh siswa saat di ponsel.
                </td>
                <td className="py-3 px-3 text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  Satu pusat Portal Siswa 3-tab terpadu di Sidebar (dengan tombol akses cepat di ponsel).
                </td>
              </tr>

              <tr>
                <td className="py-3 px-3 font-semibold text-white">Kapasitas Feed Beranda (Homepage)</td>
                <td className="py-3 px-3 text-red-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  Terbatas 3 artikel acak satu kolom memanjang tanpa penyeimbang baris.
                </td>
                <td className="py-3 px-3 text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  Standar 8 postingan per halaman (grid responsif 2×4 seimbang; setel Number of posts on main page = 8).
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* SEO Checklist Cards */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-200 mb-4 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Daftar Fitur Optimasi SEO &amp; Core Web Vitals yang Diimplementasikan
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SEO_CHECKLIST.map((item, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-white mb-1">{item.title}</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed mb-2">{item.detail}</p>
                <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-950/50 text-emerald-400 border border-emerald-900/60">
                  Dampak: {item.impact}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
