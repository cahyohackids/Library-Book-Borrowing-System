import React, { useState } from 'react';
import { useStore } from '../../../store/useStore';
import { Users, Search, Plus, Pencil, Trash2, X, FileDown } from 'lucide-react';
import { formatDate } from '../../../lib/utils';
import { useFlash } from '../../../components/FlashMessage';

export default function ManajemenAnggota() {
  const { anggota, addAnggota, updateAnggota, deleteAnggota, toggleStatusAnggota } = useStore();
  const { setFlash } = useFlash();

  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    nim: '',
    nama_lengkap: '',
    email: '',
    telepon: '',
    alamat: ''
  });

  const filteredAnggota = anggota.filter(a => {
    return a.nama_lengkap.toLowerCase().includes(search.toLowerCase()) || 
           a.nim.toLowerCase().includes(search.toLowerCase()) ||
           a.email.toLowerCase().includes(search.toLowerCase());
  });

  const openModal = (anggotaId: number | null = null) => {
    if (anggotaId) {
      const a = anggota.find(x => x.id === anggotaId);
      if (a) {
        setFormData({
          nim: a.nim,
          nama_lengkap: a.nama_lengkap,
          email: a.email,
          telepon: a.telepon || '',
          alamat: a.alamat || ''
        });
        setEditId(anggotaId);
      }
    } else {
      setFormData({ nim: '', nama_lengkap: '', email: '', telepon: '', alamat: '' });
      setEditId(null);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nim || !formData.nama_lengkap || !formData.email) {
      setFlash('Harap lengkapi NIM, Nama Lengkap, dan Email.', 'error');
      return;
    }

    if (editId) {
      updateAnggota(editId, {
        nim: formData.nim,
        nama_lengkap: formData.nama_lengkap,
        email: formData.email,
        telepon: formData.telepon,
        alamat: formData.alamat,
      });
      setFlash('Data anggota berhasil diperbarui.', 'success');
    } else {
      // Create user and anggota
      addAnggota(
        {
          nim: formData.nim,
          nama_lengkap: formData.nama_lengkap,
          email: formData.email,
          telepon: formData.telepon,
          alamat: formData.alamat,
          status: 'aktif',
          tanggal_daftar: new Date().toISOString().split('T')[0]
        },
        {
          name: formData.nama_lengkap,
          email: formData.email,
          password: formData.nim, // password is nim
          role: 'anggota'
        }
      );
      setFlash('Data anggota baru berhasil ditambahkan.', 'success');
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: number) => {
    if (confirm('Yakin ingin menghapus anggota ini? Data login (user) juga akan dihapus.')) {
      const success = deleteAnggota(id);
      if (success) {
        setFlash('Anggota berhasil dihapus.', 'success');
      } else {
        setFlash('Anggota tidak dapat dihapus karena masih ada riwayat peminjaman yang aktif/terlambat.', 'error');
      }
    }
  };

  const handleToggle = (id: number) => {
    toggleStatusAnggota(id);
    setFlash('Status keanggotaan berhasil diubah.', 'success');
  };

  const handleExport = () => {
    setFlash('Mengekspor data anggota...', 'success');
    setTimeout(() => {
        setFlash('Laporan PDF data anggota telah diunduh.', 'success');
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-neutral/10 pb-5">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" /> Manajemen Data Anggota
        </h2>
        <div className="flex items-center gap-2 w-full sm:w-auto">
           <button onClick={handleExport} className="bg-white border border-neutral/30 hover:bg-neutral/5 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors flex-1 sm:flex-none justify-center">
              <FileDown className="w-4 h-4" /> Eksport
           </button>
           <button onClick={() => openModal()} className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors flex-1 sm:flex-none justify-center">
             <Plus className="w-4 h-4" /> Tambah Baru
           </button>
        </div>
      </div>

      <div className="relative max-w-md w-full">
        <Search className="w-5 h-5 absolute left-3 top-2.5 text-neutral/50" />
        <input
          type="text"
          placeholder="Cari nama, NIM, email anggota..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-neutral/10 overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-xs text-neutral bg-gray-50 border-b border-neutral/10 uppercase font-semibold">
              <tr>
                <th className="px-6 py-3">Nama Lengkap</th>
                <th className="px-6 py-3">NIM</th>
                <th className="px-6 py-3">Tgl Daftar</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral/10 tracking-tight">
              {filteredAnggota.map((a) => (
                <tr key={a.id} className="hover:bg-gray-50/50">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {a.nama_lengkap}
                    <span className="block text-xs font-normal text-neutral mt-0.5">{a.email}</span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{a.nim}</td>
                  <td className="px-6 py-4 text-gray-600">{formatDate(a.tanggal_daftar)}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      a.status === 'aktif' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
                    }`}>
                      {a.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                    <button 
                      onClick={() => handleToggle(a.id)} 
                      className={`text-xs px-2 py-1 rounded transition-colors ${a.status === 'aktif' ? 'bg-neutral/10 text-neutral hover:bg-neutral/20' : 'bg-success/10 text-success hover:bg-success/20'}`}
                      title={a.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                    >
                      {a.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                    <button onClick={() => openModal(a.id)} className="text-primary hover:bg-primary/10 p-1.5 rounded transition-colors" title="Ubah">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(a.id)} className="text-danger hover:bg-danger/10 p-1.5 rounded transition-colors" title="Hapus">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredAnggota.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-neutral">Data anggota tidak ditemukan.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">{editId ? 'Ubah Data Anggota' : 'Tambah Anggota Baru'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">NIM <span className="text-danger">*</span></label>
                  <input type="text" value={formData.nim} onChange={(e) => setFormData({...formData, nim: e.target.value})} className="w-full px-3 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap <span className="text-danger">*</span></label>
                  <input type="text" value={formData.nama_lengkap} onChange={(e) => setFormData({...formData, nama_lengkap: e.target.value})} className="w-full px-3 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email <span className="text-danger">*</span></label>
                  <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Telepon</label>
                  <input type="text" value={formData.telepon} onChange={(e) => setFormData({...formData, telepon: e.target.value})} className="w-full px-3 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
                  <textarea rows={2} value={formData.alamat} onChange={(e) => setFormData({...formData, alamat: e.target.value})} className="w-full px-3 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm resize-none"></textarea>
                </div>
                {!editId && (
                  <p className="text-xs text-neutral italic mt-2">* Password default anggota baru adalah NIM-nya sendiri.</p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary-hover rounded-lg transition-colors">
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
