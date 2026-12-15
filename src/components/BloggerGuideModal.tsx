import React from 'react';
import { BookOpen, CheckCircle, AlertTriangle, ArrowRight, X, ExternalLink, Copy } from 'lucide-react';

interface BloggerGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BloggerGuideModal: React.FC<BloggerGuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl text-slate-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white">Panduan Pemasangan di Blogger</h3>
              <p className="text-xs text-slate-400">Langkah aman menerapkan tema baru di blog simonmurd.com</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs sm:text-sm text-slate-300 leading-relaxed">
          
          {/* Warning Backup */}
          <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-900/60 flex items-start gap-3 text-amber-200">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-amber-300 mb-1">Langkah 0: Cadangkan (Backup) Tema Lama</h4>
              <p className="text-xs text-amber-200/80">
                Sebelum mengganti tema, buka <strong>Blogger Dashboard &rarr; Tema &rarr; Klik tanda panah bawah di samping tombol SESUAIKAN &rarr; Cadangkan</strong>. Simpan file XML lama ke komputer sebagai arsip.
              </p>
            </div>
          </div>

          {/* Steps */}
          <div className="space-y-4">
            
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                1
              </div>
              <div>
                <h4 className="font-bold text-white mb-1">Buka Editor HTML Blogger</h4>
                <p className="text-xs text-slate-400">
                  Di dashboard Blogger, buka menu <strong>Tema</strong> &rarr; klik ikon panah di samping 'Sesuaikan' &rarr; pilih <strong>Edit HTML</strong>.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                2
              </div>
              <div>
                <h4 className="font-bold text-white mb-1">Salin &amp; Tempel Seluruh Kode XML</h4>
                <p className="text-xs text-slate-400">
                  Klik tombol <strong>"Salin Kode"</strong> pada tab 'Tema Lengkap (XML)' di aplikasi ini. Kembali ke editor Blogger, tekan <code>Ctrl + A</code> untuk menyeleksi seluruh kode lama, lalu tekan <code>Ctrl + V</code> untuk menimpa dengan kode baru.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                3
              </div>
              <div>
                <h4 className="font-bold text-white mb-1">Simpan Perubahan</h4>
                <p className="text-xs text-slate-400">
                  Klik ikon disket <strong>Simpan</strong> (kanan atas editor Blogger). Tunggu hingga muncul notifikasi "Update Berhasil".
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                4
              </div>
              <div>
                <h4 className="font-bold text-white mb-1">Setel &ldquo;Number of posts on main page&rdquo; ke 8</h4>
                <p className="text-xs text-slate-400">
                  Agar tata letak kartu beranda Simonmurd tampil seimbang (grid responsif <strong>8 kartu artikel / 2×4</strong>), buka dasbor Blogger &rarr; <strong>Setelan (Settings)</strong> &rarr; bagian <strong>Postingan (Posts)</strong> &rarr; ubah <strong>&ldquo;Maksimal postingan yang ditampilkan di halaman utama&rdquo; / &ldquo;Number of posts on main page&rdquo;</strong> menjadi <strong>8</strong>, lalu klik Simpan.
                </p>
                <p className="text-[11px] text-sky-300/90 mt-1.5 bg-sky-950/40 border border-sky-800/50 rounded-lg px-2.5 py-1.5">
                  <strong>Catatan Auto-Pagination Blogger:</strong> Jika artikel panjang/berisi diagram SVG (&plusmn;45–65 KB/post), server Blogger terkadang memangkas beranda menjadi 3 pos. Tema XML Simonmurd sudah dilengkapi <strong>Auto-Hydrator 8 Postingan</strong> yang otomatis melengkapi kartu hingga 8 di beranda/label tanpa perlu mengedit pos lama. Untuk pos baru, setel juga <strong>Setelan &rarr; Feed situs &rarr; Izinkan feed blog = Hingga batas lanjut (Until Jump Break)</strong>.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                5
              </div>
              <div>
                <h4 className="font-bold text-white mb-1">Pengaturan Versi Seluler di Blogger</h4>
                <p className="text-xs text-slate-400">
                  Pastikan pengaturan seluler Blogger diatur ke <strong>&ldquo;Khusus / Desktop&rdquo;</strong> agar kode responsive baru aktif sepenuhnya (Blogger &rarr; Tema &rarr; Setelan Seluler &rarr; Pilih &ldquo;Desktop&rdquo;). Karena tema baru ini sudah 100% responsive mandiri tanpa butuh template seluler default Blogger yang kaku.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                6
              </div>
              <div>
                <h4 className="font-bold text-white mb-1">Atur Deskripsi Penelusuran di Setelan Blogger</h4>
                <p className="text-xs text-slate-400">
                  Buka menu <strong>Setelan &rarr; Tag Meta &rarr; Aktifkan Deskripsi Penelusuran</strong>. Masukkan deskripsi ringkas (misal: &ldquo;Portal Edukasi TJKT dan Kurikulum Merdeka Simon Murdani Yusuf&rdquo;). Hal ini membuat Google menampilkan rangkuman tepat di hasil pencarian.
                </p>
              </div>
            </div>

          </div>

          {/* Direct link button */}
          <div className="pt-2 border-t border-slate-800 flex justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all"
            >
              Saya Mengerti, Tutup Panduan
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
