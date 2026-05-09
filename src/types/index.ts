export type Role = 'admin' | 'anggota';
export type StatusAnggota = 'aktif' | 'nonaktif';
export type StatusPeminjaman = 'aktif' | 'dikembalikan' | 'terlambat';
export type StatusBayar = 'belum' | 'lunas';

export interface User {
  id: number;
  name: string;
  email: string;
  password?: string;
  role: Role;
}

export interface Anggota {
  id: number;
  user_id: number;
  nim: string;
  nama_lengkap: string;
  email: string;
  telepon: string;
  alamat: string;
  status: StatusAnggota;
  tanggal_daftar: string;
}

export interface Kategori {
  id: number;
  nama_kategori: string;
  deskripsi: string;
}

export interface Buku {
  id: number;
  kategori_id: number;
  judul: string;
  pengarang: string;
  penerbit: string;
  tahun_terbit: number;
  isbn: string;
  stok_total: number;
  stok_tersedia: number;
  deskripsi: string;
  cover_image: string | null;
}

export interface Peminjaman {
  id: number;
  anggota_id: number;
  buku_id: number;
  admin_id: number;
  tanggal_pinjam: string;
  tanggal_jatuh_tempo: string;
  tanggal_kembali: string | null;
  status: StatusPeminjaman;
  catatan: string;
}

export interface Denda {
  id: number;
  peminjaman_id: number;
  jumlah_hari: number;
  nominal_per_hari: number;
  total_denda: number;
  status_bayar: StatusBayar;
  tanggal_bayar: string | null;
}
