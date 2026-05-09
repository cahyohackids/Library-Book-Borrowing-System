import React from 'react';
import { useStore } from '../../store/useStore';
import { Book, Users, Clock, AlertTriangle } from 'lucide-react';
import { formatDate } from '../../lib/utils';
import { useFlash } from '../../components/FlashMessage';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { buku, anggota, peminjaman, checkTerlambat, kembalikanBuku } = useStore();
  const { setFlash } = useFlash();

  React.useEffect(() => {
    checkTerlambat();
  }, [checkTerlambat]);

  const totalBuku = buku.length;
  const anggotaAktif = anggota.filter(a => a.status === 'aktif').length;
  const dipinjam = peminjaman.filter(p => p.status === 'aktif').length;
  const terlambat = peminjaman.filter(p => p.status === 'terlambat').length;

  const peminjamanTerbaru = [...peminjaman]
    .sort((a, b) => new Date(b.tanggal_pinjam).getTime() - new Date(a.tanggal_pinjam).getTime())
    .slice(0, 5);

  const getAnggotaName = (id: number) => anggota.find(a => a.id === id)?.nama_lengkap || 'Unknown';
  const getBukuTitle = (id: number) => buku.find(b => b.id === id)?.judul || 'Unknown';

  const handleProsesKembali = (id: number) => {
    if (confirm('Proses pengembalian buku ini?')) {
      kembalikanBuku(id);
      setFlash('Buku berhasil dikembalikan', 'success');
    }
  };

  // Prepare chart data (Stats per month)
  const statsData = peminjaman.reduce((acc, p) => {
    const month = new Date(p.tanggal_pinjam).toLocaleString('id-ID', { month: 'short' });
    const existing = acc.find(item => item.name === month);
    if (existing) {
      existing.peminjaman += 1;
    } else {
      acc.push({ name: month, peminjaman: 1 });
    }
    return acc;
  }, [] as { name: string; peminjaman: number }[]);

  // If no data, provide placeholder
  const chartData = statsData.length > 0 ? statsData : [
    { name: 'Jan', peminjaman: 0 },
    { name: 'Feb', peminjaman: 0 },
    { name: 'Mar', peminjaman: 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Card 1 */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-neutral/10 flex items-center justify-between">
          <div>
            <p className="text-neutral text-sm font-medium">Total Koleksi Buku</p>
            <h3 className="text-3xl font-bold text-gray-800 mt-1">{totalBuku}</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Book className="w-6 h-6 text-primary" />
          </div>
        </div>
        
        {/* Card 2 */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-neutral/10 flex items-center justify-between">
          <div>
            <p className="text-neutral text-sm font-medium">Anggota Aktif</p>
            <h3 className="text-3xl font-bold text-gray-800 mt-1">{anggotaAktif}</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center">
            <Users className="w-6 h-6 text-success" />
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-neutral/10 flex items-center justify-between">
          <div>
            <p className="text-neutral text-sm font-medium">Sedang Dipinjam</p>
            <h3 className="text-3xl font-bold text-gray-800 mt-1">{dipinjam}</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Clock className="w-6 h-6 text-primary" />
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-neutral/10 flex items-center justify-between">
          <div>
            <p className="text-neutral text-sm font-medium">Terlambat</p>
            <h3 className="text-3xl font-bold text-gray-800 mt-1">{terlambat}</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-danger/10 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-danger" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-neutral/10 overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral/10 bg-gray-50/50">
            <h3 className="text-base font-semibold text-gray-800 uppercase tracking-wider">Statistik Peminjaman</h3>
          </div>
          <div className="p-4 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: '#F3F4F6' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="peminjaman" fill="#2E74B5" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-neutral/10 overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral/10 bg-gray-50/50">
            <h3 className="text-base font-semibold text-gray-800 uppercase tracking-wider">Aktivitas Terkini</h3>
          </div>
          <div className="p-4">
             <div className="space-y-4">
                {peminjamanTerbaru.length === 0 ? (
                  <p className="text-center text-sm text-neutral py-4">Belum ada aktivitas.</p>
                ) : peminjamanTerbaru.slice(0, 4).map(p => (
                   <div key={p.id} className="flex gap-3 text-sm">
                      <div className="w-2 h-2 mt-1.5 rounded-full bg-primary shrink-0 relative">
                        <div className="absolute top-2 left-1 -translate-x-1/2 w-0.5 h-10 bg-gray-100 last:hidden"></div>
                      </div>
                      <div>
                        <p className="text-gray-800"><span className="font-medium text-gray-900">{getAnggotaName(p.anggota_id)}</span> meminjam buku <span className="italic">"{getBukuTitle(p.buku_id)}"</span></p>
                        <p className="text-xs text-neutral mt-0.5">{formatDate(p.tanggal_pinjam)}</p>
                      </div>
                   </div>
                ))}
             </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-neutral/10 overflow-hidden relative">
        <div className="px-4 md:px-6 py-4 border-b border-neutral/10 bg-gray-50/50 flex items-center justify-between">
          <h3 className="text-base font-semibold text-gray-800 uppercase tracking-wider">Daftar Peminjaman Aktif</h3>
        </div>
        <div className="overflow-x-auto w-full">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-xs text-neutral bg-gray-50 border-b border-neutral/10 uppercase font-semibold">
              <tr>
                <th className="px-4 md:px-6 py-3">Nama Anggota</th>
                <th className="px-4 md:px-6 py-3">Judul Buku</th>
                <th className="px-4 md:px-6 py-3">Tgl Pinjam</th>
                <th className="px-4 md:px-6 py-3">Batas Kembali</th>
                <th className="px-4 md:px-6 py-3">Status</th>
                <th className="px-4 md:px-6 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral/10 tracking-tight">
              {peminjamanTerbaru.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 md:px-6 py-8 text-center text-neutral">Belum ada transaksi peminjaman.</td>
                </tr>
              ) : peminjamanTerbaru.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50/50">
                  <td className="px-4 md:px-6 py-4 font-medium text-gray-900">{getAnggotaName(p.anggota_id)}</td>
                  <td className="px-4 md:px-6 py-4 text-gray-600 max-w-[200px] md:max-w-xs truncate">{getBukuTitle(p.buku_id)}</td>
                  <td className="px-4 md:px-6 py-4 text-gray-600">{formatDate(p.tanggal_pinjam)}</td>
                  <td className="px-4 md:px-6 py-4 text-gray-600">{formatDate(p.tanggal_jatuh_tempo)}</td>
                  <td className="px-4 md:px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      p.status === 'aktif' ? 'bg-success/10 text-success' :
                      p.status === 'terlambat' ? 'bg-danger/10 text-danger' :
                      'bg-neutral/10 text-neutral'
                    }`}>
                      {p.status.charAt(0).toUpperCase() + p.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    {(p.status === 'aktif' || p.status === 'terlambat') && (
                      <button 
                        onClick={() => handleProsesKembali(p.id)}
                        className="text-xs font-medium px-3 py-1.5 rounded bg-warning/10 text-yellow-700 hover:bg-warning/20 transition-colors"
                      >
                        Proses
                      </button>
                    )}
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
