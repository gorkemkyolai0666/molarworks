'use client';

import { useState, FormEvent, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { LogIn, Loader2, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const { login, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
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
      await login(email, password);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Giriş yapılamadı');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail('demo@dislaboratuvar.com.tr');
    setPassword('demo123456');
  };

  return (
    <div className="min-h-screen flex precision-pattern">
      <div className="hidden lg:flex flex-1 hero-gradient items-center justify-center p-12">
        <div className="max-w-md text-white">
          <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur flex items-center justify-center mb-8 border border-white/20">
            <span className="text-2xl font-bold">MW</span>
          </div>
          <h2 className="text-3xl font-bold mb-4">MolarWorks&apos;e Hoş Geldiniz</h2>
          <p className="text-blue-100 leading-relaxed">
            Diş laboratuvarınızın sipariş, üretim ve fatura süreçlerini profesyonelce yönetin.
          </p>
          <div className="mt-10 space-y-3">
            {['Gerçek zamanlı üretim takibi', 'Otomatik fatura oluşturma', 'Malzeme stok uyarıları'].map((t, i) => (
              <div key={i} className="flex items-center gap-3 text-sm text-blue-100">
                <div className="w-5 h-5 rounded-full bg-blue-400/20 flex items-center justify-center flex-shrink-0">
                  <div className="w-2 h-2 bg-blue-300 rounded-full" />
                </div>
                {t}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-amber-500 flex items-center justify-center mb-4">
              <span className="text-white font-bold text-lg">MW</span>
            </div>
          </div>

          <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Giriş Yap</h1>
          <p className="text-sm mb-8" style={{ color: 'var(--text-muted)' }}>Laboratuvar hesabınıza giriş yapın</p>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>E-posta</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="input-field" placeholder="ornek@email.com" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>Şifre</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required className="input-field pr-10" placeholder="Minimum 6 karakter" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
              {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
            </button>
          </form>

          <button onClick={fillDemo} className="mt-4 w-full py-2.5 rounded-lg text-sm font-medium border border-amber-300 text-amber-700 dark:text-amber-400 dark:border-amber-700 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors">
            Demo Hesabı Kullan
          </button>

          <p className="mt-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
            Hesabınız yok mu?{' '}
            <Link href="/register" className="font-semibold text-blue-600 hover:text-blue-500">Kayıt Ol</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
