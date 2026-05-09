import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Anggota, Buku, Denda, Kategori, Peminjaman, User, StatusPeminjaman } from '../types';

interface AppState {
  currentUser: User | null;
  users: User[];
  anggota: Anggota[];
  kategori: Kategori[];
  buku: Buku[];
  peminjaman: Peminjaman[];
  denda: Denda[];

  setStoreCurrentUser: (u: User | null) => void;
  // Actions
  login: (email: string, pass: string) => User | null;
  logout: () => void;

  addBuku: (b: Omit<Buku, 'id'>) => void;
  updateBuku: (id: number, b: Partial<Buku>) => void;
  deleteBuku: (id: number) => boolean;

  addAnggota: (a: Omit<Anggota, 'id' | 'user_id'>, u: Omit<User, 'id'>) => void;
  updateAnggota: (id: number, a: Partial<Anggota>) => void;
  toggleStatusAnggota: (id: number) => void;
  deleteAnggota: (id: number) => boolean;

  addPeminjaman: (p: Omit<Peminjaman, 'id'>) => void;
  kembalikanBuku: (id: number) => void;

  checkTerlambat: () => void;
}

const seedUsers: User[] = [
  { id: 1, name: 'Admin Perpus', email: 'admin@library.ac.id', password: 'admin123', role: 'admin' },
  { id: 2, name: 'Anggota Satu', email: 'anggota1@student.ac.id', password: 'anggota123', role: 'anggota' },
  { id: 3, name: 'Anggota Dua', email: 'anggota2@student.ac.id', password: 'anggota123', role: 'anggota' },
];

const seedAnggota: Anggota[] = [
  { id: 1, user_id: 2, nim: '211201241001', nama_lengkap: 'Anggota Satu', email: 'anggota1@student.ac.id', telepon: '08123456789', alamat: 'Semarang', status: 'aktif', tanggal_daftar: '2026-01-10' },
  { id: 2, user_id: 3, nim: '211201241002', nama_lengkap: 'Anggota Dua', email: 'anggota2@student.ac.id', telepon: '08123456780', alamat: 'Semarang', status: 'aktif', tanggal_daftar: '2026-01-11' },
];

const seedKategori: Kategori[] = [
  { id: 1, nama_kategori: 'Fiksi', deskripsi: 'Karya sastra imajinatif' },
  { id: 2, nama_kategori: 'Non-Fiksi', deskripsi: 'Karya sastra berdasarkan fakta' },
  { id: 3, nama_kategori: 'Sains & Teknologi', deskripsi: 'Buku terkait ilmu pengetahuan dan teknologi' },
  { id: 4, nama_kategori: 'Sejarah', deskripsi: 'Buku tentang peristiwa masa lalu' },
  { id: 5, nama_kategori: 'Pendidikan', deskripsi: 'Buku bahan ajar' },
  { id: 6, nama_kategori: 'Biografi', deskripsi: 'Kisah hidup tokoh' },
  { id: 7, nama_kategori: 'Agama', deskripsi: 'Buku literatur keagamaan' },
  { id: 8, nama_kategori: 'Umum', deskripsi: 'Buku umum lainnya' },
];

const seedBuku: Buku[] = [
  { id: 1, kategori_id: 3, judul: 'Clean Code: A Handbook of Agile Software Craftsmanship', pengarang: 'Robert C. Martin', penerbit: 'Prentice Hall', tahun_terbit: 2008, isbn: '9780132350884', stok_total: 3, stok_tersedia: 3, deskripsi: 'Panduan referensi untuk menulis kode yang bersih.', cover_image: 'https://m.media-amazon.com/images/I/41xShlnTZTL._SX376_BO1,204,203,200_.jpg' },
  { id: 2, kategori_id: 3, judul: 'Design Patterns: Elements of Reusable Object-Oriented Software', pengarang: 'Erich Gamma, dkk', penerbit: 'Addison-Wesley', tahun_terbit: 1994, isbn: '9780201633610', stok_total: 1, stok_tersedia: 1, deskripsi: 'Buku pola desain berorientasi objek yang populer (GoF).', cover_image: 'https://m.media-amazon.com/images/I/81gtKoapHFL._SY466_.jpg' },
  { id: 3, kategori_id: 3, judul: 'Software Engineering', pengarang: 'Ian Sommerville', penerbit: 'Pearson', tahun_terbit: 2015, isbn: '9780133943030', stok_total: 5, stok_tersedia: 5, deskripsi: 'Buku lengkap mengenai rekayasa perangkat lunak.', cover_image: 'https://m.media-amazon.com/images/I/41kZ-Uq2UjL._SY445_SX342_.jpg' },
  { id: 4, kategori_id: 4, judul: 'Sapiens: A Brief History of Humankind', pengarang: 'Yuval Noah Harari', penerbit: 'Harvill Secker', tahun_terbit: 2011, isbn: '9780062316097', stok_total: 2, stok_tersedia: 2, deskripsi: 'Sejarah evolusi dan peradaban umat manusia.', cover_image: 'https://m.media-amazon.com/images/I/713jIoMO3UL._SY466_.jpg' },
];

import { doc, setDoc, updateDoc, deleteDoc, getDocs, collection } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: seedUsers, // Use initial mock data to seed DB if empty
      anggota: seedAnggota,
      kategori: seedKategori,
      buku: seedBuku,
      peminjaman: [],
      denda: [],

      setStoreCurrentUser: (u) => set({ currentUser: u }),

      login: (email, pass) => {
        const user = get().users.find((u) => u.email === email && u.password === pass);
        if (user) {
          set({ currentUser: user });
          return user;
        }
        return null;
      },
      logout: () => set({ currentUser: null }),

      addBuku: (b) => {
        const newId = (get().buku.length > 0 ? Math.max(...get().buku.map((b) => b.id)) : 0) + 1;
        const newBuku = { ...b, id: newId };
        set((state) => ({ buku: [...state.buku, newBuku] }));
        setDoc(doc(db, 'buku', String(newId)), newBuku).catch(console.error);
      },
      updateBuku: (id, updates) => {
        set((state) => ({
          buku: state.buku.map((b) => (b.id === id ? { ...b, ...updates } : b)),
        }));
        setDoc(doc(db, 'buku', String(id)), updates as any, { merge: true }).catch(console.error);
      },
      deleteBuku: (id) => {
        const hasPeminjaman = get().peminjaman.some((p) => p.buku_id === id && p.status === 'aktif');
        if (hasPeminjaman) return false;
        set((state) => ({ buku: state.buku.filter((b) => b.id !== id) }));
        deleteDoc(doc(db, 'buku', String(id))).catch(console.error);
        return true;
      },

      addAnggota: (a, u) => {
        const newUser = {
          ...u,
          id: (get().users.length > 0 ? Math.max(...get().users.map((u) => u.id)) : 0) + 1,
        };
        const newAnggota = {
          ...a,
          id: (get().anggota.length > 0 ? Math.max(...get().anggota.map((ag) => ag.id)) : 0) + 1,
          user_id: newUser.id,
        };
        set((state) => ({
          users: [...state.users, newUser],
          anggota: [...state.anggota, newAnggota]
        }));
        setDoc(doc(db, 'users', String(newUser.id)), newUser).catch(console.error);
        setDoc(doc(db, 'anggota', String(newAnggota.id)), newAnggota).catch(console.error);
      },
      updateAnggota: (id, updates) => {
        set((state) => ({
          anggota: state.anggota.map((a) => (a.id === id ? { ...a, ...updates } : a)),
        }));
        setDoc(doc(db, 'anggota', String(id)), updates as any, { merge: true }).catch(console.error);
      },
      toggleStatusAnggota: (id) => {
        const a = get().anggota.find((x) => x.id === id);
        if(!a) return;
        const newStatus = a.status === 'aktif' ? 'nonaktif' : 'aktif';
        set((state) => ({
          anggota: state.anggota.map((a) => (a.id === id ? { ...a, status: newStatus } : a)),
        }));
        setDoc(doc(db, 'anggota', String(id)), { status: newStatus }, { merge: true }).catch(console.error);
      },
      deleteAnggota: (id) => {
        const hasPeminjaman = get().peminjaman.some((p) => p.anggota_id === id && (p.status === 'aktif' || p.status === 'terlambat'));
        if (hasPeminjaman) return false;
        
        const anggota = get().anggota.find((a) => a.id === id);
        if (anggota) {
          set((state) => ({
            users: state.users.filter((u) => u.id !== anggota.user_id),
            anggota: state.anggota.filter((a) => a.id !== id)
          }));
          deleteDoc(doc(db, 'anggota', String(id))).catch(console.error);
          deleteDoc(doc(db, 'users', String(anggota.user_id))).catch(console.error);
        }
        return true;
      },

      addPeminjaman: (p) => {
        const newId = (get().peminjaman.length > 0 ? Math.max(...get().peminjaman.map((pm) => pm.id)) : 0) + 1;
        const newP = { ...p, id: newId };
        
        const b = get().buku.find((x) => x.id === p.buku_id);
        const stok = b ? b.stok_tersedia - 1 : 0;
        
        set((state) => ({
          peminjaman: [...state.peminjaman, newP],
          buku: state.buku.map((b) => b.id === p.buku_id ? { ...b, stok_tersedia: stok } : b)
        }));

        setDoc(doc(db, 'peminjaman', String(newId)), newP).catch(console.error);
        if (b) {
            setDoc(doc(db, 'buku', String(b.id)), { stok_tersedia: stok }, { merge: true }).catch(console.error);
        }
      },
      kembalikanBuku: (id) => {
        const p = get().peminjaman.find((pm) => pm.id === id);
        if (!p) return;

        const today = new Date().toISOString().split('T')[0];
        const jatuhTempo = new Date(p.tanggal_jatuh_tempo);
        const kembaliDate = new Date(today);
        let status: 'dikembalikan' | 'terlambat' = 'dikembalikan';
        let denda = null;

        if (kembaliDate > jatuhTempo) {
          const diffTime = Math.abs(kembaliDate.getTime() - jatuhTempo.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          const nominal_per_hari = 500;
          denda = {
            id: (get().denda.length > 0 ? Math.max(...get().denda.map((d) => d.id)) : 0) + 1,
            peminjaman_id: id,
            jumlah_hari: diffDays,
            nominal_per_hari,
            total_denda: diffDays * nominal_per_hari,
            status_bayar: 'belum',
            tanggal_bayar: null
          } as Denda;
        }

        const b = get().buku.find(x => x.id === p.buku_id);
        const stok = b ? b.stok_tersedia + 1 : 1;

        set((state) => ({
          peminjaman: state.peminjaman.map((pm) => pm.id === id ? { ...pm, status: 'dikembalikan', tanggal_kembali: today } : pm),
          buku: state.buku.map((b) => b.id === p.buku_id ? { ...b, stok_tersedia: stok } : b),
          denda: denda ? [...state.denda, denda] : state.denda
        }));

        setDoc(doc(db, 'peminjaman', String(id)), { status: 'dikembalikan', tanggal_kembali: today }, { merge: true }).catch(console.error);
        if (b) setDoc(doc(db, 'buku', String(b.id)), { stok_tersedia: stok }, { merge: true }).catch(console.error);
        if (denda) setDoc(doc(db, 'denda', String(denda.id)), denda).catch(console.error);
      },

      checkTerlambat: () => {
        const today = new Date().toISOString().split('T')[0];
        set((state) => {
          let updated = false;
          const newPeminjaman = state.peminjaman.map((p) => {
            if (p.status === 'aktif' && new Date(p.tanggal_jatuh_tempo) < new Date(today)) {
              updated = true;
              setDoc(doc(db, 'peminjaman', String(p.id)), { status: 'terlambat' }, { merge: true }).catch(console.error);
              return { ...p, status: 'terlambat' };
            }
            return p;
          });
          return updated ? { peminjaman: newPeminjaman as Peminjaman[] } : {};
        });
      }
    }),
    {
      name: 'library-system-storage',
    }
  )
);
