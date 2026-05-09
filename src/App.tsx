import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store/useStore';
import { FlashProvider, FlashMessageComponent } from './components/FlashMessage';

import Login from './pages/auth/Login';
import AdminLayout from './layouts/AdminLayout';
import AnggotaLayout from './layouts/AnggotaLayout';

import AdminDashboard from './pages/admin/Dashboard';
import AdminBuku from './pages/admin/buku/index';
import AdminAnggota from './pages/admin/anggota/index';
import AdminPeminjaman from './pages/admin/peminjaman/index';

import AnggotaBukuList from './pages/anggota/buku/index';
import AnggotaBukuDetail from './pages/anggota/buku/show';
import AnggotaRiwayat from './pages/anggota/riwayat/index';

function ProtectedRoute({ children, allowedRole }: { children: React.ReactNode, allowedRole: 'admin' | 'anggota' }) {
  const currentUser = useStore(state => state.currentUser);
  
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role !== allowedRole) {
    if (currentUser.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    return <Navigate to="/anggota/buku" replace />;
  }
  
  return <>{children}</>;
}

export default function App() {
  React.useEffect(() => {
    useStore.getState().checkTerlambat();
  }, []);

  return (
    <FlashProvider>
      <FlashMessageComponent />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          
          <Route path="/admin" element={<ProtectedRoute allowedRole="admin"><AdminLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="buku" element={<AdminBuku />} />
            <Route path="anggota" element={<AdminAnggota />} />
            <Route path="peminjaman" element={<AdminPeminjaman />} />
          </Route>

          <Route path="/anggota" element={<ProtectedRoute allowedRole="anggota"><AnggotaLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="buku" replace />} />
            <Route path="buku" element={<AnggotaBukuList />} />
            <Route path="buku/:id" element={<AnggotaBukuDetail />} />
            <Route path="riwayat" element={<AnggotaRiwayat />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </FlashProvider>
  );
}
