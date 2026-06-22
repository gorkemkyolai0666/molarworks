'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import MolarNav from '@/components/molar-nav';
import { LoadingState, ErrorState, EmptyState } from '@/components/states';
import { Badge } from '@/components/ui/badge';
import { Users, Plus, X, Search, Phone, Mail, MapPin } from 'lucide-react';

interface Dentist {
  id: string;
  fullName: string;
  clinicName: string;
  phone: string;
  email: string;
  city: string;
  _count: { orders: number; invoices: number };
}

export default function DentistsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [dentists, setDentists] = useState<Dentist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ fullName: '', clinicName: '', phone: '', email: '', city: '', address: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) { router.replace('/login'); return; }
    if (user) loadDentists();
  }, [user, authLoading, router]);

  const loadDentists = async () => {
    try {
      setLoading(true);
      const data = await api.dentists.list() as Dentist[];
      setDentists(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!form.fullName.trim()) return;
    setSaving(true);
    try {
      await api.dentists.create(form as unknown as Record<string, unknown>);
      setShowForm(false);
      setForm({ fullName: '', clinicName: '', phone: '', email: '', city: '', address: '' });
      loadDentists();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Oluşturulamadı');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu diş hekimini silmek istediğinize emin misiniz?')) return;
    try {
      await api.dentists.delete(id);
      loadDentists();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Silinemedi');
    }
  };

  const filtered = dentists.filter((d) =>
    d.fullName.toLowerCase().includes(search.toLowerCase()) ||
    d.clinicName.toLowerCase().includes(search.toLowerCase())
  );

  if (authLoading) return null;

  return (
    <div className="min-h-screen lg:pl-64">
      <MolarNav />
      <main className="p-6 lg:p-8 pt-20 lg:pt-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>Diş Hekimleri</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Müşteri diş hekimlerinizi yönetin</p>
          </div>
          <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> Yeni Hekim Ekle
          </button>
        </div>

        {showForm && (
          <div className="card mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Yeni Diş Hekimi</h3>
              <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="input-field" placeholder="Ad Soyad *" />
              <input value={form.clinicName} onChange={(e) => setForm({ ...form, clinicName: e.target.value })} className="input-field" placeholder="Klinik Adı" />
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" placeholder="Telefon" />
              <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" placeholder="E-posta" />
              <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="input-field" placeholder="Şehir" />
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field" placeholder="Adres" />
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={handleCreate} disabled={saving} className="btn-primary">{saving ? 'Kaydediliyor...' : 'Kaydet'}</button>
              <button onClick={() => setShowForm(false)} className="btn-secondary">İptal</button>
            </div>
          </div>
        )}

        <div className="mb-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-9" placeholder="Hekim veya klinik ara..." />
          </div>
        </div>

        {loading && <LoadingState />}
        {error && <ErrorState message={error} onRetry={loadDentists} />}

        {!loading && !error && filtered.length === 0 && (
          <EmptyState title="Henüz diş hekimi eklenmemiş" description="İlk müşteri hekiminizi ekleyerek başlayın" icon={Users} />
        )}

        {!loading && filtered.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((d) => (
              <div key={d.id} className="card group hover:border-blue-200 dark:hover:border-blue-800 transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{d.fullName}</h3>
                    {d.clinicName && <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>{d.clinicName}</p>}
                  </div>
                  <button onClick={() => handleDelete(d.id)} className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 transition-all">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-1.5 text-sm mb-3">
                  {d.phone && <div className="flex items-center gap-2" style={{ color: 'var(--text-muted)' }}><Phone className="w-3.5 h-3.5" />{d.phone}</div>}
                  {d.email && <div className="flex items-center gap-2" style={{ color: 'var(--text-muted)' }}><Mail className="w-3.5 h-3.5" />{d.email}</div>}
                  {d.city && <div className="flex items-center gap-2" style={{ color: 'var(--text-muted)' }}><MapPin className="w-3.5 h-3.5" />{d.city}</div>}
                </div>
                <div className="flex gap-2">
                  <Badge variant="info">{d._count.orders} sipariş</Badge>
                  <Badge variant="secondary">{d._count.invoices} fatura</Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
