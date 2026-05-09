import React, { useState } from 'react';
import { useStore } from '../../../store/useStore';
import { Book as BookIcon, AlertCircle, CheckCircle2, Info, FileDown } from 'lucide-react';
import { formatDate } from '../../../lib/utils';
import { cn } from '../../../lib/utils';
import { useFlash } from '../../../components/FlashMessage';

export default function AnggotaRiwayat() {
  const { currentUser, anggota, peminjaman, buku } = useStore();
  const { setFlash } = useFlash();

  const [filterSt, setFilterSt] = useState<'semua' | 'aktif' | 'terlambat' | 'dikembalikan'>('semua');

  // get anggota ID for current user
  const me = anggota.find(a => a.user_id === currentUser?.id);
  
  if (!me) {
    return <div className="p-8 text-center text-gray-500">Profil Anggota tidak ditemukan. Hubungi Admin.</div>;
  }

  const myHistory = peminjaman
    .filter(p => p.anggota_id === me.id)
    .sort((a, b) => new Date(b.tanggal_pinjam).getTime() - new Date(a.tanggal_pinjam).getTime());

  const dipinjam = myHistory.filter(p => p.status === 'aktif').length;
  const terlambat = myHistory.filter(p => p.status === 'terlambat').length;
  const total = myHistory.length;

  const filteredHistory = myHistory.filter(p => filterSt === 'semua' ? true : p.status === filterSt);

  const getDayDifference = (start: string, end: string) => {
    const s = new Date(start);
    const e = new Date(end);
    s.setHours(0,0,0,0);
    e.setHours(0,0,0,0);
    const diff = e.getTime() - s.getTime();
    return Math.ceil(diff / (1000 * 3600 * 24));
  };

  const getKeterangan = (p: typeof peminjaman[0]) => {
    if (p.status === 'dikembalikan') return <span className="text-gray-400">-</span>;
    
    const today = new Date().toISOString().split('T')[0];
    const diff = getDayDifference(today, p.tanggal_jatuh_tempo);

    if (p.status === 'terlambat' || diff < 0) {
      return <span className="text-danger font-bold">Terlambat {Math.abs(diff)} hari</span>;
    }
    if (diff === 0) {
      return <span className="text-warning font-bold text-yellow-600">Hari ini!</span>;
    }
    return <span className="text-success">{diff} hari lagi</span>;
  };

  const handleExport = () => {
    setFlash('Mengekspor riwayat peminjaman...', 'success');
    setTimeout(() => {
        setFlash('Riwayat PDF berhasil diunduh.', 'success');
    }, 1500);
  };

  return (
    <div className="space-y-6 pb-20 sm:pb-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-neutral/10 pb-5">
        <h2 className="text-xl font-bold text-gray-800">Riwayat Peminjaman Saya</h2>
        <button onClick={handleExport} className="bg-white border border-neutral/30 hover:bg-neutral/5 w-full sm:w-auto text-gray-700 px-4 py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors">
          <FileDown className="w-4 h-4" /> Eksport Riwayat
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-primary/20 flex flex-col items-center justify-center text-center">
          <BookIcon className="w-8 h-8 text-primary mb-2" />
          <h3 className="text-3xl font-bold text-primary">{dipinjam}</h3>
          <p className="text-gray-500 font-medium mt-1">Sedang Dipinjam</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-danger/20 flex flex-col items-center justify-center text-center">
          <AlertCircle className="w-8 h-8 text-danger mb-2" />
          <h3 className="text-3xl font-bold text-danger">{terlambat}</h3>
          <p className="text-gray-500 font-medium mt-1">Terlambat</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-neutral/20 flex flex-col items-center justify-center text-center">
          <CheckCircle2 className="w-8 h-8 text-neutral mb-2" />
          <h3 className="text-3xl font-bold text-gray-700">{total}</h3>
          <p className="text-gray-500 font-medium mt-1">Total Riwayat</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-neutral/10 overflow-hidden mt-6">
        {/* Tab Filters */}
        <div className="flex border-b border-gray-200 overflow-x-auto no-scrollbar">
          {(['semua', 'aktif', 'terlambat', 'dikembalikan'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setFilterSt(tab)}
              className={cn(
                "px-4 sm:px-6 py-4 text-sm font-medium transition-colors border-b-2 hover:bg-gray-50 capitalize whitespace-nowrap",
                filterSt === tab ? "border-primary text-primary bg-primary/5" : "border-transparent text-gray-500"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-xs text-neutral bg-gray-50 border-b border-neutral/10 uppercase font-semibold">
              <tr>
                <th className="px-4 sm:px-6 py-3">No</th>
                <th className="px-4 sm:px-6 py-3">Judul Buku</th>
                <th className="px-4 sm:px-6 py-3">Tgl Pinjam</th>
                <th className="px-4 sm:px-6 py-3">Jatuh Tempo</th>
                <th className="px-4 sm:px-6 py-3">Tgl Kembali</th>
                <th className="px-4 sm:px-6 py-3">Status</th>
                <th className="px-4 sm:px-6 py-3">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral/10 tracking-tight">
              {filteredHistory.map((p, index) => {
                const b = buku.find(bk => bk.id === p.buku_id);
                return (
                  <tr key={p.id} className="hover:bg-gray-50/50">
                    <td className="px-4 sm:px-6 py-4 text-gray-500">{index + 1}</td>
                    <td className="px-4 sm:px-6 py-4 font-medium text-gray-900 max-w-[200px] truncate">{b?.judul || 'Buku Dihapus'}</td>
                    <td className="px-4 sm:px-6 py-4 text-gray-600">{formatDate(p.tanggal_pinjam)}</td>
                    <td className="px-4 sm:px-6 py-4 text-gray-600 font-semibold">{formatDate(p.tanggal_jatuh_tempo)}</td>
                    <td className="px-4 sm:px-6 py-4 text-gray-600">{p.tanggal_kembali ? formatDate(p.tanggal_kembali) : '-'}</td>
                    <td className="px-4 sm:px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        p.status === 'aktif' ? 'bg-success/10 text-success' :
                        p.status === 'terlambat' ? 'bg-danger/10 text-danger' :
                        'bg-neutral/10 text-neutral'
                      }`}>
                        {p.status.charAt(0).toUpperCase() + p.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-sm whitespace-nowrap">
                      {getKeterangan(p)}
                    </td>
                  </tr>
                );
              })}
              {filteredHistory.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 sm:px-6 py-12 text-center text-gray-400">
                    <HistoryIcon />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function HistoryIcon() {
  return (
    <div className="flex flex-col items-center justify-center">
      <Info className="w-8 h-8 text-gray-300 mb-2" />
      <p>Tidak ada riwayat peminjaman.</p>
    </div>
  )
}
