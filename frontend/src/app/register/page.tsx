'use client';

import { useState, FormEvent, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { UserPlus, Loader2 } from 'lucide-react';

export default function RegisterPage() {
  const { register, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '', firstName: '', lastName: '', laboratoryName: '', city: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user) router.replace('/dashboard');
  }, [user, authLoading, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Kayıt oluşturulamadı');
    } finally {
      setLoading(false);
    }
  };

  const update = (key: string, val: string) => setForm((prev) => ({ ...prev, [key]: val }));

  return (
    <div className="min-h-screen flex items-center justify-center p-6 precision-pattern">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-amber-500 flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-lg">MW</span>
          </div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Yeni Hesap Oluştur</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Laboratuvarınızı MolarWorks ile dijitalleştirin</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="card space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>Ad</label>
              <input value={form.firstName} onChange={(e) => update('firstName', e.target.value)} required className="input-field" placeholder="Adınız" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>Soyad</label>
              <input value={form.lastName} onChange={(e) => update('lastName', e.target.value)} required className="input-field" placeholder="Soyadınız" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>Laboratuvar Adı</label>
            <input value={form.laboratoryName} onChange={(e) => update('laboratoryName', e.target.value)} required className="input-field" placeholder="Dental Laboratuvar Ltd." />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>Şehir</label>
            <input value={form.city} onChange={(e) => update('city', e.target.value)} className="input-field" placeholder="İstanbul" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>E-posta</label>
            <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} required className="input-field" placeholder="ornek@email.com" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>Şifre</label>
            <input type="password" value={form.password} onChange={(e) => update('password', e.target.value)} required minLength={6} className="input-field" placeholder="Minimum 6 karakter" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            {loading ? 'Kayıt oluşturuluyor...' : 'Kayıt Ol'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
          Zaten hesabınız var mı?{' '}
          <Link href="/login" className="font-semibold text-blue-600 hover:text-blue-500">Giriş Yap</Link>
        </p>
      </div>
    </div>
  );
}
