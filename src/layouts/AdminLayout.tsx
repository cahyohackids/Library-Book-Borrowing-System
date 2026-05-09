import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { Book, Users, LayoutDashboard, ClipboardPlus, LogOut, Menu, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { useFlash } from '../components/FlashMessage';

const menuItems = [
  { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/admin/buku', icon: Book, label: 'Manajemen Buku' },
  { path: '/admin/anggota', icon: Users, label: 'Manajemen Anggota' },
  { path: '/admin/peminjaman', icon: ClipboardPlus, label: 'Transaksi Pinjam' },
];

export default function AdminLayout() {
  const { currentUser, logout } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const { setFlash } = useFlash();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    logout();
    setFlash('Berhasil keluar dari sistem.', 'success');
    navigate('/login');
  };

  const currentMenu = menuItems.find(m => location.pathname.startsWith(m.path));
  const pageTitle = currentMenu ? currentMenu.label : 'Dashboard';

  return (
    <div className="flex h-screen bg-bg-light overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar  */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-[250px] bg-[#1B4F8A] text-white flex flex-col transition-transform duration-300 lg:static lg:translate-x-0 lg:flex-shrink-0",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <Book className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-sm leading-tight">Library Book</h1>
              <p className="text-xs text-white/80">Borrowing System</p>
            </div>
          </div>
          <button className="lg:hidden text-white/80" onClick={() => setIsMobileMenuOpen(false)}>
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {menuItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors",
                  isActive ? "bg-[#2E74B5] border-l-4 border-white font-medium" : "text-white/80 hover:bg-white/10 hover:text-white"
                )}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 text-white/80 hover:bg-white/10 hover:text-white rounded-md transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Topbar */}
        <header className="bg-white shadow-sm border-b border-gray-200 h-16 px-4 md:px-6 flex items-center justify-between flex-shrink-0 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden p-2 text-gray-500 hover:text-primary rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-xl font-semibold text-gray-800 hidden sm:block">{pageTitle}</h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900 leading-none">{currentUser?.name}</p>
              <p className="text-xs text-neutral mt-1">Administrator</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
              {currentUser?.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Content Wrapper */}
        <div className="p-4 md:p-6 max-w-7xl mx-auto w-full">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
