'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';
import { ArrowRight, Factory, ClipboardList, Users, Package, FileText, Shield } from 'lucide-react';

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) router.replace('/dashboard');
  }, [user, loading, router]);

  if (loading) return null;
  if (user) return null;

  const features = [
    { icon: ClipboardList, title: 'Sipariş Yönetimi', desc: 'Kron, köprü, protez ve implant siparişlerini tek panelden takip edin.' },
    { icon: Factory, title: 'Üretim Takibi', desc: 'Ölçü alımından kalite kontrole tüm aşamaları izleyin.' },
    { icon: Users, title: 'Hekim Portföyü', desc: 'Diş hekimlerinizi ve kliniklerini kolayca yönetin.' },
    { icon: Package, title: 'Malzeme Envanteri', desc: 'Porselen, alaşım, akrilik stoklarınızı anlık takip edin.' },
    { icon: FileText, title: 'Faturalama', desc: 'Otomatik fatura oluşturma ve ödeme takibi yapın.' },
    { icon: Shield, title: 'Kalite Kontrol', desc: 'Her siparişte üretim kalite adımlarını doğrulayın.' },
  ];

  return (
    <div className="min-h-screen">
      <header className="hero-gradient text-white">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur flex items-center justify-center border border-white/20">
              <span className="text-white font-bold">MW</span>
            </div>
            <span className="text-xl font-bold tracking-tight">MolarWorks</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="px-4 py-2 text-sm font-medium text-white/80 hover:text-white transition-colors">
              Giriş Yap
            </Link>
            <Link href="/register" className="px-5 py-2.5 bg-white text-slate-900 rounded-lg text-sm font-semibold hover:bg-slate-100 transition-all shadow-lg">
              Ücretsiz Başla
            </Link>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 py-24 md:py-32 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 backdrop-blur rounded-full text-xs font-medium mb-8 border border-white/20">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Diş Laboratuvarları İçin Profesyonel Çözüm
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight max-w-4xl mx-auto">
            Protez Üretiminizi
            <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent"> Dijitalleştirin</span>
          </h1>
          <p className="mt-6 text-lg text-blue-100 max-w-2xl mx-auto leading-relaxed">
            Sipariş alımından teslimata, malzeme yönetiminden faturalamaya — laboratuvarınızın tüm operasyonlarını tek platformda yönetin.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register" className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-slate-900 rounded-xl text-sm font-bold hover:bg-slate-100 transition-all shadow-xl">
              Hemen Başla <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/login" className="inline-flex items-center gap-2 px-8 py-3.5 bg-white/10 backdrop-blur text-white border border-white/20 rounded-xl text-sm font-semibold hover:bg-white/20 transition-all">
              Demo Hesapla Dene
            </Link>
          </div>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Laboratuvarınız İçin Eksiksiz Platform
          </h2>
          <p className="mt-3 text-lg" style={{ color: 'var(--text-muted)' }}>
            Tüm iş süreçlerinizi tek bir yerden yönetin
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <div key={i} className="card group hover:border-blue-200 dark:hover:border-blue-800 transition-all">
              <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center mb-4 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/40 transition-colors">
                <f.icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-semibold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>{f.title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t" style={{ borderColor: 'var(--border-color)' }}>
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            &copy; 2026 MolarWorks. Tüm hakları saklıdır.
          </p>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Diş laboratuvarları için profesyonel yönetim çözümü
          </p>
        </div>
      </footer>
    </div>
  );
}
