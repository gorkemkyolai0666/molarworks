'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  Factory,
  Package,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Gösterge Paneli', icon: LayoutDashboard },
  { href: '/dentists', label: 'Diş Hekimleri', icon: Users },
  { href: '/orders', label: 'Siparişler', icon: ClipboardList },
  { href: '/production', label: 'Üretim Takibi', icon: Factory },
  { href: '/materials', label: 'Malzemeler', icon: Package },
  { href: '/invoices', label: 'Faturalar', icon: FileText },
  { href: '/settings', label: 'Ayarlar', icon: Settings },
];

export default function MolarNav() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <>
      <nav className="fixed top-0 left-0 h-full w-64 hidden lg:flex flex-col z-40" style={{ background: 'var(--bg-nav)' }}>
        <div className="p-6 border-b border-slate-700/50">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-amber-500 flex items-center justify-center">
              <span className="text-white font-bold text-sm">MW</span>
            </div>
            <div>
              <h1 className="text-white font-bold text-lg tracking-tight">MolarWorks</h1>
              <p className="text-slate-400 text-[11px]">Diş Laboratuvarı Yönetimi</p>
            </div>
          </Link>
        </div>

        <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-blue-600/20 text-blue-400'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <item.icon className="w-[18px] h-[18px]" />
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="p-4 border-t border-slate-700/50">
          <button onClick={toggle} className="flex items-center gap-2 px-3 py-2 text-slate-400 hover:text-white text-sm w-full rounded-lg hover:bg-slate-800 transition-all">
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {dark ? 'Açık Tema' : 'Koyu Tema'}
          </button>
          {user && (
            <div className="mt-3 px-3">
              <p className="text-white text-sm font-medium truncate">{user.firstName} {user.lastName}</p>
              <p className="text-slate-400 text-xs truncate">{user.email}</p>
              <button onClick={logout} className="mt-2 flex items-center gap-2 text-red-400 hover:text-red-300 text-sm transition-colors">
                <LogOut className="w-4 h-4" />
                Çıkış Yap
              </button>
            </div>
          )}
        </div>
      </nav>

      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 h-14 flex items-center justify-between px-4" style={{ background: 'var(--bg-nav)' }}>
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-amber-500 flex items-center justify-center">
            <span className="text-white font-bold text-xs">MW</span>
          </div>
          <span className="text-white font-bold">MolarWorks</span>
        </Link>
        <button onClick={() => setOpen(!open)} className="text-white p-2">
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden fixed inset-0 z-40 pt-14" style={{ background: 'var(--bg-nav)' }}>
          <div className="p-4 space-y-1">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium ${
                    active ? 'bg-blue-600/20 text-blue-400' : 'text-slate-300'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              );
            })}
            <button onClick={() => { toggle(); setOpen(false); }} className="flex items-center gap-3 px-4 py-3 text-slate-300 text-sm w-full">
              {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              {dark ? 'Açık Tema' : 'Koyu Tema'}
            </button>
            <button onClick={() => { logout(); setOpen(false); }} className="flex items-center gap-3 px-4 py-3 text-red-400 text-sm w-full">
              <LogOut className="w-5 h-5" />
              Çıkış Yap
            </button>
          </div>
        </div>
      )}
    </>
  );
}
