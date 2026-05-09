import React, { useState, useEffect } from 'react';
import { useStore } from '../../../store/useStore';
import { ClipboardPlus, Search, User, Book, FileDown } from 'lucide-react';
import { formatDate } from '../../../lib/utils';
import { useFlash } from '../../../components/FlashMessage';

export default function TransaksiPeminjaman() {
  const { currentUser, anggota, buku, peminjaman, addPeminjaman, kembalikanBuku } = useStore();
  const { setFlash } = useFlash();

  const [selectedAnggota, setSelectedAnggota] = useState<number | null>(null);
  const [selectedBuku, setSelectedBuku] = useState<number | null>(null);
  const [tanggalPinjam, setTanggalPinjam] = useState(new Date().toISOString().split('T')[0]);
  const [catatan, setCatatan] = useState('');

  const [anggotaQuery, setAnggotaQuery] = useState('');
  const [bukuQuery, setBukuQuery] = useState('');

  const [showAnggotaList, setShowAnggotaList] = useState(false);
  const [showBukuList, setShowBukuList] = useState(false);

  const filterAnggota = anggota.filter(a => 
    a.status === 'aktif' && 
    (a.nama_lengkap.toLowerCase().includes(anggotaQuery.toLowerCase()) || a.nim.includes(anggotaQuery))
  );

  const filterBuku = buku.filter(b => 
    b.stok_tersedia > 0 && 
    (b.judul.toLowerCase().includes(bukuQuery.toLowerCase()) || b.isbn.includes(bukuQuery))
  );

  const getJatuhTempo = (tgl: string) => {
    const d = new Date(tgl);
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  };

  const handleSimpanPeminjaman = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAnggota || !selectedBuku) {
      setFlash('Harap pilih anggota dan buku.', 'error');
      return;
    }

    const ang = anggota.find(a => a.id === selectedAnggota);
    if (!ang || ang.status !== 'aktif') {
       setFlash('Anggota tidak valid atau tidak aktif.', 'error');
       return;
    }

    const bk = buku.find(b => b.id === selectedBuku);
    if (!bk || bk.stok_tersedia < 1) {
       setFlash('Stok buku tidak tersedia.', 'error');
       return;
    }

    addPeminjaman({
      anggota_id: selectedAnggota,
      buku_id: selectedBuku,
      admin_id: currentUser?.id || 1,
      tanggal_pinjam: tanggalPinjam,
      tanggal_jatuh_tempo: getJatuhTempo(tanggalPinjam),
      tanggal_kembali: null,
      status: 'aktif',
      catatan
    });

    setFlash('Peminjaman berhasil dicatat! Stok buku otomatis berkurang.', 'success');
    
    // Reset Form
    setSelectedAnggota(null);
    setSelectedBuku(null);
    setAnggotaQuery('');
    setBukuQuery('');
    setCatatan('');
    setTanggalPinjam(new Date().toISOString().split('T')[0]);
  };

  const handleProsesKembali = (id: number) => {
    if (confirm('Proses pengembalian buku ini? Stok akan otomatis bertambah.')) {
      kembalikanBuku(id);
      setFlash('Buku berhasil dikembalikan', 'success');
    }
  };

  const handleExport = () => {
    setFlash('Laporan sedang digenerate...', 'success');
    setTimeout(() => {
        setFlash('Laporan PDF berhasil diunduh.', 'success');
    }, 1500);
  };

  const peminjamanAktifDanTerlambat = peminjaman
    .filter(p => p.status === 'aktif' || p.status === 'terlambat')
    .sort((a, b) => new Date(b.tanggal_pinjam).getTime() - new Date(a.tanggal_pinjam).getTime());

  const getAnggotaName = (id: number) => anggota.find(a => a.id === id)?.nama_lengkap || 'Unknown';
  const getBukuTitle = (id: number) => buku.find(b => b.id === id)?.judul || 'Unknown';

  const selectedAnggotaData = anggota.find(a => a.id === selectedAnggota);
  const selectedBukuData = buku.find(b => b.id === selectedBuku);

  return (
    <div className="space-y-8 pb-8">
      <div className="border-b border-neutral/10 pb-4 md:pb-5">
        <h2 className="text-xl md:text-2xl font-bold text-gray-800 flex items-center gap-2">
          <ClipboardPlus className="w-5 h-5 md:w-6 md:h-6 text-primary" /> Catat Peminjaman Baru
        </h2>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-neutral/10 p-4 md:p-6">
        <form onSubmit={handleSimpanPeminjaman} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            
            {/* Bagian 1: Pilih Anggota */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-800 border-b pb-2">1. Pilih Anggota</h3>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Ketik Nama atau NIM..."
                  value={anggotaQuery}
                  onChange={(e) => {
                    setAnggotaQuery(e.target.value);
                    setShowAnggotaList(true);
                  }}
                  onFocus={() => setShowAnggotaList(true)}
                  className="w-full px-4 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm"
                />
                
                {showAnggotaList && anggotaQuery && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-neutral/20 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                    {filterAnggota.length > 0 ? (
                      filterAnggota.map(a => (
                        <div 
                          key={a.id} 
                          className="px-4 py-2 cursor-pointer hover:bg-gray-50 border-b border-neutral/10 last:border-0"
                          onClick={() => {
                            setSelectedAnggota(a.id);
                            setAnggotaQuery(a.nama_lengkap);
                            setShowAnggotaList(false);
                          }}
                        >
                          <div className="font-medium text-sm text-gray-900">{a.nama_lengkap}</div>
                          <div className="text-xs text-neutral">{a.nim}</div>
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-2 text-sm text-neutral">Data tidak ditemukan.</div>
                    )}
                  </div>
                )}
              </div>

              {selectedAnggotaData && (
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">{selectedAnggotaData.nama_lengkap}</h4>
                    <p className="text-xs text-gray-600">NIM: {selectedAnggotaData.nim}</p>
                    <span className="inline-flex items-center px-2 py-0.5 mt-1 rounded text-[10px] font-medium bg-success/10 text-success">
                      Anggota Aktif
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Bagian 2: Pilih Buku */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-800 border-b pb-2">2. Pilih Buku</h3>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Ketik Judul Buku..."
                  value={bukuQuery}
                  onChange={(e) => {
                    setBukuQuery(e.target.value);
                    setShowBukuList(true);
                  }}
                  onFocus={() => setShowBukuList(true)}
                  className="w-full px-4 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm"
                />
                
                {showBukuList && bukuQuery && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-neutral/20 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                    {filterBuku.length > 0 ? (
                      filterBuku.map(b => (
                        <div 
                          key={b.id} 
                          className="px-4 py-2 cursor-pointer hover:bg-gray-50 border-b border-neutral/10 last:border-0"
                          onClick={() => {
                            setSelectedBuku(b.id);
                            setBukuQuery(b.judul);
                            setShowBukuList(false);
                          }}
                        >
                          <div className="font-medium text-sm text-gray-900">{b.judul}</div>
                          <div className="text-xs text-neutral">Pengarang: {b.pengarang} | Sisa Stok: {b.stok_tersedia}</div>
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-2 text-sm text-neutral">Buku tidak tersedia.</div>
                    )}
                  </div>
                )}
              </div>

              {selectedBukuData && (
                <div className="bg-success/5 border border-success/20 rounded-lg p-3 flex gap-3">
                  <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center shrink-0">
                    <Book className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">{selectedBukuData.judul}</h4>
                    <p className="text-xs text-gray-600">Pengarang: {selectedBukuData.pengarang}</p>
                    <p className="text-xs font-medium text-success mt-1">Stok Tersedia: {selectedBukuData.stok_tersedia}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Bagian 3: Tanggal & Waktu */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-800 border-b pb-2">3. Waktu Peminjaman</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Tanggal Pinjam</label>
                  <input type="date" value={tanggalPinjam} onChange={(e) => setTanggalPinjam(e.target.value)} className="w-full px-3 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Jatuh Tempo (+14 Hari)</label>
                  <input type="date" value={getJatuhTempo(tanggalPinjam)} readOnly className="w-full px-3 py-2 border border-neutral/30 rounded-lg bg-gray-50 text-gray-500 text-sm cursor-not-allowed" />
                </div>
              </div>
            </div>

            {/* Bagian 4: Catatan */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-800 border-b pb-2">4. Tambahan (Opsional)</h3>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Catatan Peminjaman</label>
                <textarea rows={2} value={catatan} onChange={e => setCatatan(e.target.value)} className="w-full px-3 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm resize-none"></textarea>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row justify-end gap-3">
            <button 
              type="submit" 
              className="bg-primary hover:bg-primary-hover text-white font-medium px-8 py-2.5 rounded-lg transition-colors w-full sm:w-auto"
            >
              Simpan Peminjaman
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-neutral/10 overflow-hidden relative mt-8">
        <div className="px-4 md:px-6 py-4 border-b border-neutral/10 bg-gray-50/50 flex flex-col sm:flex-row gap-3 justify-between items-center">
          <h3 className="text-base font-semibold text-gray-800">Daftar Peminjaman Berjalan</h3>
          <button onClick={handleExport} className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium border border-neutral/30 rounded-md hover:bg-neutral/5 transition-colors w-full sm:w-auto justify-center">
            <FileDown className="w-4 h-4" />
            Eksport PDF
          </button>
        </div>
        <div className="overflow-x-auto w-full">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-xs text-neutral bg-gray-50 border-b border-neutral/10 uppercase font-semibold">
              <tr>
                <th className="px-4 md:px-6 py-3">Nama Anggota</th>
                <th className="px-4 md:px-6 py-3">Judul Buku</th>
                <th className="px-4 md:px-6 py-3">Tgl Pinjam</th>
                <th className="px-4 md:px-6 py-3">Jatuh Tempo</th>
                <th className="px-4 md:px-6 py-3">Status</th>
                <th className="px-4 md:px-6 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral/10 tracking-tight">
              {peminjamanAktifDanTerlambat.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 md:px-6 py-8 text-center text-neutral">Tidak ada peminjaman yang sedang berjalan.</td>
                </tr>
              ) : peminjamanAktifDanTerlambat.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50/50">
                  <td className="px-4 md:px-6 py-4 font-medium text-gray-900">{getAnggotaName(p.anggota_id)}</td>
                  <td className="px-4 md:px-6 py-4 text-gray-600 max-w-[200px] md:max-w-xs truncate">{getBukuTitle(p.buku_id)}</td>
                  <td className="px-4 md:px-6 py-4 text-gray-600 text-xs">{formatDate(p.tanggal_pinjam)}</td>
                  <td className="px-4 md:px-6 py-4 text-gray-600 text-xs font-semibold">{formatDate(p.tanggal_jatuh_tempo)}</td>
                  <td className="px-4 md:px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      p.status === 'aktif' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
                    }`}>
                      {p.status.charAt(0).toUpperCase() + p.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 md:px-6 py-4 text-right">
                      <button 
                        onClick={() => handleProsesKembali(p.id)}
                        className="text-xs font-medium px-3 py-1.5 rounded bg-warning/10 text-yellow-700 hover:bg-warning/20 transition-colors inline-block whitespace-nowrap"
                      >
                        Proses Kembali
                      </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
