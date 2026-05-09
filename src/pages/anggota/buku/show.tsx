import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../../../store/useStore';
import { ArrowLeft, Book as BookIcon } from 'lucide-react';
import { useFlash } from '../../../components/FlashMessage';

export default function AnggotaBukuDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { buku, kategori, currentUser, anggota, addPeminjaman, peminjaman } = useStore();
  const { setFlash } = useFlash();

  const b = buku.find(x => x.id === parseInt(id || '0'));
  
  // Ambil data anggota current user
  const userAnggota = anggota.find(a => a.user_id === currentUser?.id);

  if (!b) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Buku tidak ditemukan!</h2>
        <button onClick={() => navigate('/anggota/buku')} className="text-primary hover:underline">Kembali ke Pencarian</button>
      </div>
    );
  }

  const kat = kategori.find(k => k.id === b.kategori_id);
  
  // Cek apakah anggota sudah meminjam buku ini namun belum dikembalikan
  const sudahMeminjam = userAnggota && peminjaman.some(p => p.anggota_id === userAnggota.id && p.buku_id === b.id && (p.status === 'aktif' || p.status === 'terlambat'));

  const handlePinjam = () => {
    if (!userAnggota) {
      setFlash('Data anggota Anda tidak ditemukan.', 'error');
      return;
    }
    
    if (userAnggota.status !== 'aktif') {
      setFlash('Status keanggotaan Anda tidak aktif. Tidak dapat meminjam buku.', 'error');
      return;
    }

    if (b.stok_tersedia <= 0) {
      setFlash('Mohon maaf, stok buku sedang kosong.', 'error');
      return;
    }

    if (sudahMeminjam) {
      setFlash('Anda masih meminjam buku ini. Harap kembalikan terlebih dahulu.', 'warning');
      return;
    }

    // Hitung tanggal 7 hari dari sekarang
    const getTanggal = (date: Date) => date.toISOString().split('T')[0];
    const today = new Date();
    const jatuhTempo = new Date();
    jatuhTempo.setDate(today.getDate() + 7);

    addPeminjaman({
      anggota_id: userAnggota.id,
      buku_id: b.id,
      admin_id: 1, // Default system admin
      tanggal_pinjam: getTanggal(today),
      tanggal_jatuh_tempo: getTanggal(jatuhTempo),
      tanggal_kembali: null,
      status: 'aktif',
      catatan: ''
    });

    setFlash('Berhasil meminjam buku! Silakan ambil di perpustakaan.', 'success');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <nav className="flex text-sm text-gray-500 mb-4">
        <button onClick={() => navigate('/anggota/buku')} className="hover:text-primary transition-colors flex items-center">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Beranda
        </button>
        <span className="mx-2">/</span>
        <span>Cari Buku</span>
        <span className="mx-2">/</span>
        <span className="text-gray-900 font-medium truncate">{b.judul}</span>
      </nav>

      <div className="bg-white rounded-xl shadow-sm border border-neutral/10 overflow-hidden">
        <div className="flex flex-col md:flex-row">
          {/* KOLOM KIRI (Cover) */}
          <div className="w-full md:w-1/3 bg-gray-50 p-8 flex flex-col items-center border-b md:border-b-0 md:border-r border-neutral/10">
            <div className="w-full aspect-[2/3] bg-white rounded-lg shadow-md border border-gray-200 flex flex-col items-center justify-center mb-6 overflow-hidden">
              {b.cover_image ? (
                <img src={b.cover_image} alt={`Cover ${b.judul}`} className="w-full h-full object-cover" />
              ) : (
                <>
                  <BookIcon className="w-20 h-20 text-gray-300 mb-2" />
                  <span className="text-sm text-gray-400 font-medium tracking-wide">COVER BUKU</span>
                </>
              )}
            </div>
            
            <span className={`w-full text-center py-2.5 rounded-lg font-bold tracking-wide uppercase text-sm ${
              b.stok_tersedia > 0 ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
            }`}>
              {b.stok_tersedia > 0 ? 'TERSEDIA' : 'SEDANG DIPINJAM'}
            </span>
          </div>

          {/* KOLOM KANAN (Info) */}
          <div className="w-full md:w-2/3 p-8">
            <div className="mb-6">
              <span className="inline-block px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold uppercase tracking-wider mb-3">
                {kat?.nama_kategori}
              </span>
              <h1 className="text-3xl font-bold text-gray-900 mb-2 leading-tight">{b.judul}</h1>
              <h2 className="text-xl text-gray-600">{b.pengarang}</h2>
            </div>
            
            <hr className="border-neutral/10 mb-6" />
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6 text-sm">
              <div>
                <p className="text-gray-500 mb-1">Penerbit</p>
                <p className="font-medium text-gray-900">{b.penerbit || '-'}</p>
              </div>
              <div>
                <p className="text-gray-500 mb-1">Tahun Terbit</p>
                <p className="font-medium text-gray-900">{b.tahun_terbit || '-'}</p>
              </div>
              <div>
                <p className="text-gray-500 mb-1">ISBN</p>
                <p className="font-medium text-gray-900">{b.isbn || '-'}</p>
              </div>
              <div>
                <p className="text-gray-500 mb-1">Stok / Total</p>
                <p className="font-medium text-gray-900">{b.stok_tersedia} <span className="text-gray-400">/ {b.stok_total}</span></p>
              </div>
            </div>

            <hr className="border-neutral/10 mb-6" />

            <div>
              <h3 className="text-gray-900 font-semibold mb-3">Deskripsi / Sinopsis</h3>
              <div className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                {b.deskripsi || 'Tidak ada deskripsi untuk buku ini.'}
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
               <button onClick={() => navigate('/anggota/buku')} className="px-5 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors w-full sm:w-auto text-center">
                  &larr; Kembali ke Pencarian
               </button>
               <button 
                 onClick={handlePinjam} 
                 disabled={b.stok_tersedia <= 0 || sudahMeminjam}
                 className={`px-5 py-2.5 font-medium rounded-lg transition-colors w-full sm:w-auto text-center ${
                   b.stok_tersedia <= 0 || sudahMeminjam 
                     ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                     : 'bg-primary hover:bg-primary-hover text-white shadow-sm'
                 }`}
               >
                 {sudahMeminjam ? 'Sedang Dipinjam' : b.stok_tersedia <= 0 ? 'Stok Kosong' : 'Pinjam Buku Ini'}
               </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
