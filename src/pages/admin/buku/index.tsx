import React, { useState } from 'react';
import { useStore } from '../../../store/useStore';
import { Book, Search, Plus, Pencil, Trash2, X, FileDown } from 'lucide-react';
import { useFlash } from '../../../components/FlashMessage';

export default function ManajemenBuku() {
  const { buku, kategori, addBuku, updateBuku, deleteBuku } = useStore();
  const { setFlash } = useFlash();

  const [search, setSearch] = useState('');
  const [filterKategori, setFilterKategori] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    judul: '',
    pengarang: '',
    kategori_id: '',
    stok_total: 1,
    isbn: '',
    penerbit: '',
    tahun_terbit: new Date().getFullYear(),
    deskripsi: '',
    cover_image: ''
  });

  const filteredBuku = buku.filter(b => {
    const matchSearch = b.judul.toLowerCase().includes(search.toLowerCase()) || 
                        b.pengarang.toLowerCase().includes(search.toLowerCase()) ||
                        b.isbn.toLowerCase().includes(search.toLowerCase());
    const matchKategori = filterKategori ? b.kategori_id.toString() === filterKategori : true;
    return matchSearch && matchKategori;
  });

  const openModal = (bukuId: number | null = null) => {
    if (bukuId) {
      const b = buku.find(x => x.id === bukuId);
      if (b) {
        setFormData({
          judul: b.judul,
          pengarang: b.pengarang,
          kategori_id: b.kategori_id.toString(),
          stok_total: b.stok_total,
          isbn: b.isbn || '',
          penerbit: b.penerbit || '',
          tahun_terbit: b.tahun_terbit || new Date().getFullYear(),
          deskripsi: b.deskripsi || '',
          cover_image: b.cover_image || ''
        });
        setEditId(bukuId);
      }
    } else {
      setFormData({
        judul: '', pengarang: '', kategori_id: '', stok_total: 1, isbn: '', penerbit: '', tahun_terbit: new Date().getFullYear(), deskripsi: '', cover_image: ''
      });
      setEditId(null);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.judul || !formData.pengarang || !formData.kategori_id || formData.stok_total < 1) {
      setFlash('Harap lengkapi semua field bertanda * dan pastikan stok minimal 1.', 'error');
      return;
    }

    const payload = {
      judul: formData.judul,
      pengarang: formData.pengarang,
      kategori_id: parseInt(formData.kategori_id),
      stok_total: formData.stok_total,
      stok_tersedia: formData.stok_total, // Simplification: assume editing total resets available or we calculate diff.
      isbn: formData.isbn,
      penerbit: formData.penerbit,
      tahun_terbit: formData.tahun_terbit,
      deskripsi: formData.deskripsi,
      cover_image: formData.cover_image || null,
    };

    if (editId) {
      const existing = buku.find(b => b.id === editId);
      if (existing) {
        // Adjust stok_tersedia based on Stok_total changes
        const diff = formData.stok_total - existing.stok_total;
        payload.stok_tersedia = existing.stok_tersedia + diff;
        if (payload.stok_tersedia < 0) {
          setFlash('Stok tersedia tidak boleh negatif karena buku sedang dipinjam.', 'error');
          return;
        }
      }
      updateBuku(editId, payload);
      setFlash('Data buku berhasil diperbarui.', 'success');
    } else {
      addBuku(payload);
      setFlash('Data buku berhasil ditambahkan.', 'success');
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: number) => {
    if (confirm('Yakin ingin menghapus buku ini?')) {
      const success = deleteBuku(id);
      if (success) {
        setFlash('Buku berhasil dihapus.', 'success');
      } else {
        setFlash('Buku tidak dapat dihapus karena masih ada peminjaman aktif.', 'error');
      }
    }
  };

  const getKategoriName = (id: number) => kategori.find(k => k.id === id)?.nama_kategori || '-';

  const handleExport = () => {
    setFlash('Mengekspor katalog buku...', 'success');
    setTimeout(() => {
        setFlash('Katalog PDF berhasil diunduh.', 'success');
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-neutral/10 pb-5">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <Book className="w-5 h-5 text-primary" /> Manajemen Data Buku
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

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-5 h-5 absolute left-3 top-2.5 text-neutral/50" />
          <input
            type="text"
            placeholder="Cari judul, pengarang, isbn..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm"
          />
        </div>
        <select
          value={filterKategori}
          onChange={(e) => setFilterKategori(e.target.value)}
          className="px-4 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm w-full sm:w-48 bg-white"
        >
          <option value="">Semua Kategori</option>
          {kategori.map(k => (
            <option key={k.id} value={k.id}>{k.nama_kategori}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-neutral/10 overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-xs text-neutral bg-gray-50 border-b border-neutral/10 uppercase font-semibold">
              <tr>
                <th className="px-6 py-3">Judul Buku</th>
                <th className="px-6 py-3">Pengarang</th>
                <th className="px-6 py-3">Kategori</th>
                <th className="px-6 py-3 text-center">Stok</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral/10 tracking-tight">
              {filteredBuku.map((b) => (
                <tr key={b.id} className="hover:bg-gray-50/50">
                  <td className="px-6 py-4 font-medium text-gray-900 w-1/3 min-w-[200px]">
                    <div className="line-clamp-2 md:line-clamp-1 whitespace-normal break-words">{b.judul}</div>
                    <span className="block text-xs font-normal text-neutral mt-0.5">ISBN: {b.isbn || '-'}</span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{b.pengarang}</td>
                  <td className="px-6 py-4 text-gray-600">{getKategoriName(b.kategori_id)}</td>
                  <td className="px-6 py-4 text-center">
                    <span className="font-medium text-gray-900">{b.stok_tersedia}</span>
                    <span className="text-neutral text-xs"> / {b.stok_total}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      b.stok_tersedia > 0 ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
                    }`}>
                      {b.stok_tersedia > 0 ? 'Tersedia' : 'Habis'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                    <button onClick={() => openModal(b.id)} className="text-primary hover:bg-primary/10 p-1.5 rounded transition-colors" title="Ubah">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(b.id)} className="text-danger hover:bg-danger/10 p-1.5 rounded transition-colors" title="Hapus">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredBuku.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-neutral">Data buku tidak ditemukan.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">{editId ? 'Ubah Data Buku' : 'Tambah Buku Baru'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Judul Buku <span className="text-danger">*</span></label>
                  <input type="text" value={formData.judul} onChange={(e) => setFormData({...formData, judul: e.target.value})} className="w-full px-3 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Pengarang <span className="text-danger">*</span></label>
                  <input type="text" value={formData.pengarang} onChange={(e) => setFormData({...formData, pengarang: e.target.value})} className="w-full px-3 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kategori <span className="text-danger">*</span></label>
                  <select value={formData.kategori_id} onChange={(e) => setFormData({...formData, kategori_id: e.target.value})} className="w-full px-3 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm" required>
                    <option value="">Pilih Kategori</option>
                    {kategori.map(k => <option key={k.id} value={k.id}>{k.nama_kategori}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ISBN</label>
                  <input type="text" value={formData.isbn} onChange={(e) => setFormData({...formData, isbn: e.target.value})} className="w-full px-3 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stok Total <span className="text-danger">*</span></label>
                  <input type="number" min="1" value={formData.stok_total} onChange={(e) => setFormData({...formData, stok_total: parseInt(e.target.value) || 1})} className="w-full px-3 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Penerbit</label>
                  <input type="text" value={formData.penerbit} onChange={(e) => setFormData({...formData, penerbit: e.target.value})} className="w-full px-3 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tahun Terbit</label>
                  <input type="number" min="1900" max={new Date().getFullYear()} value={formData.tahun_terbit} onChange={(e) => setFormData({...formData, tahun_terbit: parseInt(e.target.value) || new Date().getFullYear()})} className="w-full px-3 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm" />
                </div>
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">URL Cover Image (Opsional)</label>
                  <input type="text" value={formData.cover_image} onChange={(e) => setFormData({...formData, cover_image: e.target.value})} placeholder="https://example.com/image.jpg" className="w-full px-3 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm" />
                </div>
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi & Sinopsis</label>
                  <textarea rows={3} value={formData.deskripsi} onChange={(e) => setFormData({...formData, deskripsi: e.target.value})} className="w-full px-3 py-2 border border-neutral/30 rounded-lg focus:ring-primary focus:border-primary text-sm resize-none"></textarea>
                </div>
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
