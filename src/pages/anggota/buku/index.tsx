import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../../store/useStore';
import { Search, Book as BookIcon } from 'lucide-react';
import { cn } from '../../../lib/utils';

export default function AnggotaBukuList() {
  const { buku, kategori } = useStore();

  const [search, setSearch] = useState('');
  const [activeKategori, setActiveKategori] = useState<number | null>(null);

  const filteredBuku = buku.filter(b => {
    const matchSearch = b.judul.toLowerCase().includes(search.toLowerCase()) || 
                        b.pengarang.toLowerCase().includes(search.toLowerCase());
    const matchKategori = activeKategori ? b.kategori_id === activeKategori : true;
    return matchSearch && matchKategori;
  });

  const getKategoriName = (id: number) => kategori.find(k => k.id === id)?.nama_kategori || '';

  return (
    <div className="space-y-6">
      {/* Hero Search */}
      <div className="bg-primary/5 rounded-2xl p-8 border border-primary/10 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Jelajahi Koleksi Kami</h1>
        <p className="text-gray-600 mb-6">Temukan ribuan buku referensi untuk mendukung studimu.</p>
        
        <div className="max-w-2xl mx-auto flex gap-2">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-4 top-3.5 text-neutral/50" />
            <input
              type="text"
              placeholder="Cari judul, pengarang, atau kategori..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-neutral/30 rounded-xl focus:ring-primary focus:border-primary text-base shadow-sm"
            />
          </div>
          <button className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-sm hidden sm:block">
            Cari
          </button>
        </div>
      </div>

      {/* Filter Kategori (Chips) */}
      <div className="flex flex-wrap gap-2 pt-2">
        <button 
          onClick={() => setActiveKategori(null)}
          className={cn(
            "px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
            activeKategori === null ? "bg-primary text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
          )}
        >
          Semua
        </button>
        {kategori.map(k => (
          <button 
            key={k.id}
            onClick={() => setActiveKategori(k.id)}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
              activeKategori === k.id ? "bg-primary text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            )}
          >
            {k.nama_kategori}
          </button>
        ))}
      </div>

      <div className="flex justify-between items-center text-sm text-gray-500">
        <p>Menampilkan {filteredBuku.length} dari {buku.length} buku</p>
      </div>

      {/* Grid Buku */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredBuku.map(b => (
          <Link to={`/anggota/buku/${b.id}`} key={b.id} className="bg-white rounded-xl shadow-sm border border-neutral/10 overflow-hidden flex flex-col group hover:shadow-md transition-shadow cursor-pointer">
            <div className="h-48 bg-gray-100 flex flex-col items-center justify-center shrink-0 border-b border-neutral/10 relative overflow-hidden">
               {b.cover_image ? (
                 <img src={b.cover_image} alt={`Cover ${b.judul}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
               ) : (
                 <>
                   <BookIcon className="w-16 h-16 text-gray-300 mb-2 group-hover:scale-110 transition-transform duration-300" />
                   <span className="text-xs text-gray-400 font-medium">No Cover</span>
                 </>
               )}
            </div>
            <div className="p-4 flex flex-col flex-1">
              <span className="text-[10px] font-bold tracking-wider uppercase text-primary mb-1 inline-block">
                {getKategoriName(b.kategori_id)}
              </span>
              <h3 className="font-bold text-gray-900 leading-tight line-clamp-2 min-h-[40px] mb-1 group-hover:text-primary group-hover:underline underline-offset-2 transition-all">{b.judul}</h3>
              <p className="text-sm text-gray-500 mb-4">{b.pengarang}</p>
              
              <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                <span className={cn("text-xs font-semibold flex items-center gap-1", b.stok_tersedia > 0 ? "text-success" : "text-danger")}>
                  <span className={cn("w-1.5 h-1.5 rounded-full", b.stok_tersedia > 0 ? "bg-success" : "bg-danger")}></span>
                  {b.stok_tersedia > 0 ? 'Tersedia' : 'Kosong'}
                </span>
                
                <span className="text-primary hover:text-primary-hover text-sm font-semibold transition-colors">
                  Lihat Detail
                </span>
              </div>
            </div>
          </Link>
        ))}

        {filteredBuku.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-400">
            <BookIcon className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <p>Tidak ada buku yang sesuai dengan pencarian.</p>
          </div>
        )}
      </div>
    </div>
  );
}
