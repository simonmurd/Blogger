import React from 'react';
import { AlertTriangle, Lock, LogOut, RefreshCw, ShieldAlert } from 'lucide-react';
import { FuturisticLogoS } from '../FuturisticEmblems';
import { ALLOWED_OWNER_EMAIL } from '../../firebase/firebaseClient';

interface OwnerAuthGateProps {
  mode: 'loading' | 'unauthenticated' | 'unauthorized';
  currentEmail?: string | null;
  currentDisplayName?: string | null;
  emailVerified?: boolean;
  isBusy: boolean;
  authError: string | null;
  onSignIn: (options?: { preferRedirect?: boolean }) => Promise<void>;
  onSwitchAccount: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

const GoogleMarkSvg: React.FC = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    aria-hidden="true"
    className="shrink-0"
  >
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

export const OwnerAuthGate: React.FC<OwnerAuthGateProps> = ({
  mode,
  currentEmail,
  currentDisplayName,
  emailVerified = true,
  isBusy,
  authError,
  onSignIn,
  onSwitchAccount,
  onSignOut,
}) => {
  if (mode === 'loading') {
    return (
      <div className="min-h-[100dvh] w-full bg-slate-950 text-slate-100 flex items-center justify-center px-4 py-8 font-['Plus_Jakarta_Sans',sans-serif] overflow-x-hidden">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/95 p-6 sm:p-8 text-center space-y-4 shadow-2xl">
          <div className="flex justify-center">
            <FuturisticLogoS className="w-12 h-12" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-lg sm:text-xl font-bold text-white">
              Simonmurd AI CMS
            </h1>
            <p className="text-sm text-slate-400">
              Memeriksa sesi autentikasi Akun Google...
            </p>
          </div>
          <div className="flex justify-center pt-1">
            <RefreshCw className="w-5 h-5 text-cyan-400 animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'unauthorized') {
    return (
      <div className="min-h-[100dvh] w-full bg-slate-950 text-slate-100 flex items-center justify-center px-4 py-8 sm:px-6 font-['Plus_Jakarta_Sans',sans-serif] overflow-x-hidden">
        <main className="w-full max-w-lg rounded-2xl border border-rose-900/70 bg-slate-900/95 p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-rose-950/80 border border-rose-800/70 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6 text-rose-400" />
            </div>
            <div className="min-w-0 space-y-1">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                Akses Ditolak
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Aplikasi <strong>Simonmurd AI CMS</strong> bersifat privat dan hanya dapat diakses oleh akun Google pemilik.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-3 text-sm">
            <div className="space-y-0.5">
              <div className="text-xs text-slate-400">Akun yang sedang masuk</div>
              <div className="font-mono text-rose-300 break-all font-medium">
                {currentEmail || 'Email tidak terdeteksi'}
              </div>
              {currentDisplayName && (
                <div className="text-xs text-slate-400 truncate">{currentDisplayName}</div>
              )}
              {!emailVerified && (
                <div className="text-xs text-amber-300 pt-1">
                  Alamat email akun Google ini belum terverifikasi.
                </div>
              )}
            </div>

            <div className="border-t border-slate-800/80 pt-3 space-y-0.5">
              <div className="text-xs text-slate-400">Akun pemilik yang diizinkan</div>
              <div className="font-mono text-cyan-300 break-all font-semibold">
                {ALLOWED_OWNER_EMAIL}
              </div>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-800/70 bg-rose-950/40 px-4 py-3 text-xs text-rose-200 flex items-start gap-2.5 leading-relaxed"
            >
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span className="min-w-0 break-words">{authError}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void onSwitchAccount()}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-white hover:bg-slate-100 active:scale-[0.99] disabled:opacity-60 text-slate-950 text-sm font-bold flex items-center justify-center gap-2.5 transition-all cursor-pointer"
            >
              {isBusy ? (
                <RefreshCw className="w-4 h-4 animate-spin text-slate-700" />
              ) : (
                <GoogleMarkSvg />
              )}
              <span>{isBusy ? 'Mengganti Akun...' : 'Ganti Akun Google'}</span>
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => void onSignOut()}
              className="w-full sm:w-auto sm:min-w-[140px] min-h-[48px] px-5 py-3 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 active:scale-[0.99] disabled:opacity-60 text-slate-100 text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-rose-300 shrink-0" />
              <span>Keluar</span>
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full bg-slate-950 text-slate-100 flex items-center justify-center px-4 py-8 sm:px-6 font-['Plus_Jakarta_Sans',sans-serif] overflow-x-hidden">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Editorial / Brand Context Panel (desktop side-by-side, compact header on mobile) */}
        <section className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-900/75 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <FuturisticLogoS className="w-11 h-11 shrink-0" />
              <div className="min-w-0">
                <h1 className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  Simonmurd AI CMS
                </h1>
                <p className="text-xs text-cyan-400 font-medium">
                  Studio Penerbitan TJKT &amp; Blogger Sync
                </p>
              </div>
            </div>

            <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed">
              Ruang kerja redaksi privat untuk mengelola 59 Bab Kurikulum Fase F &amp; KKA - TKJ, Bank Soal HOTS, Studio SVG, Audit QA 5 Gerbang, serta sinkronisasi real-time Firebase Firestore dan Blogger.
            </p>
          </div>

          <div className="border-t border-slate-800/80 pt-4 space-y-2.5 text-xs text-slate-400">
            <div className="flex items-center gap-2 text-slate-200 font-semibold">
              <Lock className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Perlindungan Akses Pemilik Tunggal</span>
            </div>
            <p className="leading-relaxed">
              Autentikasi Google melalui Firebase memastikan hanya akun terverifikasi{' '}
              <span className="font-mono text-cyan-300 break-all">{ALLOWED_OWNER_EMAIL}</span>{' '}
              yang dapat membuka studio dan membaca atau menulis koleksi Firestore.
            </p>
          </div>
        </section>

        {/* Primary Login Card */}
        <main className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-900/95 p-6 sm:p-8 shadow-2xl flex flex-col justify-center gap-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
              Masuk dengan Akun Google
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Gunakan akun Google pemilik untuk melanjutkan dan menyinkronkan data dari Firebase Firestore.
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-800/70 bg-rose-950/40 px-4 py-3 text-xs text-rose-200 flex items-start gap-2.5 leading-relaxed"
            >
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span className="min-w-0 break-words">{authError}</span>
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void onSignIn({ preferRedirect: false })}
              className="w-full min-h-[48px] px-5 py-3.5 rounded-xl bg-white hover:bg-slate-100 active:scale-[0.99] disabled:opacity-60 text-slate-950 text-sm font-bold flex items-center justify-center gap-3 shadow-lg transition-all cursor-pointer"
            >
              {isBusy ? (
                <RefreshCw className="w-5 h-5 animate-spin text-slate-700" />
              ) : (
                <GoogleMarkSvg />
              )}
              <span>
                {isBusy ? 'Membuka Login Google...' : 'Masuk dengan Akun Google'}
              </span>
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => void onSignIn({ preferRedirect: true })}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-700/80 bg-slate-950/70 hover:bg-slate-800/80 active:scale-[0.99] disabled:opacity-50 text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              Browser HP memblokir popup? Masuk via Mode Redirect
            </button>
          </div>

          <div className="border-t border-slate-800/80 pt-4 text-xs text-slate-400 leading-relaxed">
            Nyaman diakses dari desktop maupun browser HP (Chrome / Safari). Akun Google selain{' '}
            <span className="font-mono text-slate-200 break-all">{ALLOWED_OWNER_EMAIL}</span>{' '}
            akan otomatis ditolak.
          </div>
        </main>
      </div>
    </div>
  );
};
