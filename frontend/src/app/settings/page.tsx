'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import MolarNav from '@/components/molar-nav';
import { Settings, User, Building, Shield } from 'lucide-react';

export default function SettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login');
  }, [user, authLoading, router]);

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen lg:pl-64">
      <MolarNav />
      <main className="p-6 lg:p-8 pt-20 lg:pt-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>Ayarlar</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Hesap ve laboratuvar ayarlarınızı yönetin</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
                <User className="w-5 h-5 text-blue-600" />
              </div>
              <h2 className="font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>Profil Bilgileri</h2>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Ad</label>
                  <p className="font-medium" style={{ color: 'var(--text-primary)' }}>{user.firstName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Soyad</label>
                  <p className="font-medium" style={{ color: 'var(--text-primary)' }}>{user.lastName}</p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-muted)' }}>E-posta</label>
                <p className="font-medium" style={{ color: 'var(--text-primary)' }}>{user.email}</p>
              </div>
              {user.specialty && (
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Uzmanlık</label>
                  <p className="font-medium" style={{ color: 'var(--text-primary)' }}>{user.specialty}</p>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center">
                <Shield className="w-5 h-5 text-amber-600" />
              </div>
              <h2 className="font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>Hesap Güvenliği</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Rol</label>
                <p className="font-medium capitalize" style={{ color: 'var(--text-primary)' }}>
                  {user.role === 'admin' ? 'Yönetici' : user.role === 'lab_manager' ? 'Lab Müdürü' : user.role === 'technician' ? 'Teknisyen' : user.role === 'accountant' ? 'Muhasebeci' : user.role}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Laboratuvar ID</label>
                <p className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>{user.laboratoryId || '—'}</p>
              </div>
            </div>
          </div>

          <div className="card lg:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-900/20 flex items-center justify-center">
                <Building className="w-5 h-5 text-teal-600" />
              </div>
              <h2 className="font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>Hakkında</h2>
            </div>
            <div className="grid sm:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Platform</label>
                <p className="font-medium" style={{ color: 'var(--text-primary)' }}>MolarWorks v1.0</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Destek</label>
                <p className="font-medium" style={{ color: 'var(--text-primary)' }}>destek@molarworks.com</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Lisans</label>
                <p className="font-medium" style={{ color: 'var(--text-primary)' }}>Profesyonel</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
