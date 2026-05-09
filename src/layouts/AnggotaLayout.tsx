import React, { useState, useRef, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { Book, History, LogOut, ChevronDown, User as UserIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { useFlash } from '../components/FlashMessage';

export default function AnggotaLayout() {
  const { currentUser, logout } = useStore();
  const navigate = useNavigate();
  const { setFlash } = useFlash();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleLogout = async () => {
    logout();
    setFlash('Berhasil keluar dari sistem.', 'success');
    navigate('/login');
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen bg-bg-light flex flex-col">
      {/* Navbar Atas */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center gap-2">
                <Book className="w-6 h-6 text-primary" />
                <span className="font-bold text-lg text-primary hidden sm:block">Library System</span>
              </div>
              <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
                <NavLink
                  to="/anggota/buku"
                  className={({ isActive }) => cn(
                    "inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors",
                    isActive ? "border-primary text-gray-900" : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
                  )}
                >
                  <Book className="w-4 h-4 mr-2" />
                  Cari Buku
                </NavLink>
                <NavLink
                  to="/anggota/riwayat"
                  className={({ isActive }) => cn(
                    "inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors",
                    isActive ? "border-primary text-gray-900" : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
                  )}
                >
                  <History className="w-4 h-4 mr-2" />
                  Riwayat Pinjam
                </NavLink>
              </div>
            </div>
            
            <div className="flex items-center">
              <div className="ml-3 relative" ref={dropdownRef}>
                <div>
                  <button
                    type="button"
                    className="flex bg-white text-sm rounded-full focus:outline-none items-center gap-2"
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                  >
                    <span className="hidden sm:block text-sm font-medium text-gray-700">{currentUser?.name}</span>
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <UserIcon className="w-5 h-5 text-primary" />
                    </div>
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
                
                {dropdownOpen && (
                  <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Keluar
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <div className="sm:hidden border-t border-gray-200">
            <div className="pt-2 pb-3 space-y-1 flex justify-around">
               <NavLink to="/anggota/buku" className={({isActive}) => cn("flex flex-col items-center p-2 text-sm font-medium", isActive ? "text-primary" : "text-gray-500")}>
                  <Book className="w-5 h-5" />
                  <span>Buku</span>
               </NavLink>
               <NavLink to="/anggota/riwayat" className={({isActive}) => cn("flex flex-col items-center p-2 text-sm font-medium", isActive ? "text-primary" : "text-gray-500")}>
                  <History className="w-5 h-5" />
                  <span>Riwayat</span>
               </NavLink>
            </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <Outlet />
      </main>
    </div>
  );
}
