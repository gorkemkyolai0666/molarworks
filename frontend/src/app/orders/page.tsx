'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import MolarNav from '@/components/molar-nav';
import { LoadingState, ErrorState, EmptyState } from '@/components/states';
import { Badge } from '@/components/ui/badge';
import { ClipboardList, Plus, X, Search } from 'lucide-react';

interface Order {
  id: string;
  orderNumber: string;
  prostheticType: string;
  toothNumbers: string;
  shade: string;
  status: string;
  priority: string;
  patientName: string;
  price: number;
  dueDate: string | null;
  dentist: { fullName: string; clinicName: string };
  stages: Array<{ stageName: string; status: string }>;
}

interface Dentist { id: string; fullName: string; clinicName: string; }

const statusLabels: Record<string, string> = {
  received: 'Alındı', modeling: 'Modelleme', casting: 'Döküm', porcelain: 'Porselen',
  polishing: 'Cilalama', quality_check: 'Kalite Kontrol', ready: 'Hazır', delivered: 'Teslim Edildi', cancelled: 'İptal',
};
const statusVariants: Record<string, 'info' | 'warning' | 'success' | 'destructive' | 'secondary'> = {
  received: 'info', modeling: 'warning', casting: 'warning', porcelain: 'warning',
  polishing: 'warning', quality_check: 'info', ready: 'success', delivered: 'secondary', cancelled: 'destructive',
};
const typeLabels: Record<string, string> = {
  crown: 'Kron', bridge: 'Köprü', denture: 'Protez', implant: 'İmplant',
  veneer: 'Veneer', inlay_onlay: 'İnley/Onley', night_guard: 'Gece Plağı',
};

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [dentists, setDentists] = useState<Dentist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ orderNumber: '', prostheticType: 'crown', toothNumbers: '', shade: 'A2', dentistId: '', patientName: '', priority: 'normal', dueDate: '', price: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) { router.replace('/login'); return; }
    if (user) { loadOrders(); loadDentists(); }
  }, [user, authLoading, router]);

  const loadOrders = async () => {
    try { setLoading(true); setOrders(await api.orders.list() as Order[]); } catch (err: unknown) { setError(err instanceof Error ? err.message : 'Yüklenemedi'); } finally { setLoading(false); }
  };
  const loadDentists = async () => {
    try { setDentists(await api.dentists.list() as Dentist[]); } catch {} 
  };

  const handleCreate = async () => {
    if (!form.orderNumber.trim() || !form.dentistId) return;
    setSaving(true);
    try {
      await api.orders.create({ ...form, price: form.price ? parseFloat(form.price) : 0 } as unknown as Record<string, unknown>);
      setShowForm(false);
      setForm({ orderNumber: '', prostheticType: 'crown', toothNumbers: '', shade: 'A2', dentistId: '', patientName: '', priority: 'normal', dueDate: '', price: '' });
      loadOrders();
    } catch (err: unknown) { setError(err instanceof Error ? err.message : 'Oluşturulamadı'); } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu siparişi silmek istediğinize emin misiniz?')) return;
    try { await api.orders.delete(id); loadOrders(); } catch (err: unknown) { setError(err instanceof Error ? err.message : 'Silinemedi'); }
  };

  const filtered = orders.filter((o) =>
    o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
    o.patientName.toLowerCase().includes(search.toLowerCase()) ||
    o.dentist.fullName.toLowerCase().includes(search.toLowerCase())
  );

  if (authLoading) return null;

  return (
    <div className="min-h-screen lg:pl-64">
      <MolarNav />
      <main className="p-6 lg:p-8 pt-20 lg:pt-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>Siparişler</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Protez siparişlerini yönetin ve takip edin</p>
          </div>
          <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> Yeni Sipariş
          </button>
        </div>

        {showForm && (
          <div className="card mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Yeni Sipariş</h3>
              <button onClick={() => setShowForm(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <input value={form.orderNumber} onChange={(e) => setForm({ ...form, orderNumber: e.target.value })} className="input-field" placeholder="Sipariş No *" />
              <select value={form.prostheticType} onChange={(e) => setForm({ ...form, prostheticType: e.target.value })} className="input-field">
                {Object.entries(typeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <select value={form.dentistId} onChange={(e) => setForm({ ...form, dentistId: e.target.value })} className="input-field">
                <option value="">Hekim Seç *</option>
                {dentists.map((d) => <option key={d.id} value={d.id}>{d.fullName}</option>)}
              </select>
              <input value={form.toothNumbers} onChange={(e) => setForm({ ...form, toothNumbers: e.target.value })} className="input-field" placeholder="Diş Numaraları" />
              <select value={form.shade} onChange={(e) => setForm({ ...form, shade: e.target.value })} className="input-field">
                {['A1','A2','A3','A3_5','B1','B2','B3','C1','C2','D2','D3','BL1','BL2'].map((s) => <option key={s} value={s}>{s.replace('_','.')}</option>)}
              </select>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="input-field">
                <option value="low">Düşük</option><option value="normal">Normal</option><option value="high">Yüksek</option><option value="urgent">Acil</option>
              </select>
              <input value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} className="input-field" placeholder="Hasta Adı" />
              <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="input-field" />
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field" placeholder="Fiyat (TL)" />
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
            <input value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-9" placeholder="Sipariş, hasta veya hekim ara..." />
          </div>
        </div>

        {loading && <LoadingState />}
        {error && <ErrorState message={error} onRetry={loadOrders} />}
        {!loading && !error && filtered.length === 0 && <EmptyState title="Henüz sipariş yok" description="İlk protez siparişinizi ekleyin" icon={ClipboardList} />}

        {!loading && filtered.length > 0 && (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="table-header text-left pb-3 px-3">Sipariş No</th>
                  <th className="table-header text-left pb-3 px-3">Tip</th>
                  <th className="table-header text-left pb-3 px-3">Hekim</th>
                  <th className="table-header text-left pb-3 px-3">Hasta</th>
                  <th className="table-header text-left pb-3 px-3">Diş / Renk</th>
                  <th className="table-header text-left pb-3 px-3">Durum</th>
                  <th className="table-header text-left pb-3 px-3">Öncelik</th>
                  <th className="table-header text-left pb-3 px-3">Teslim</th>
                  <th className="table-header text-right pb-3 px-3">Fiyat</th>
                  <th className="table-header text-right pb-3 px-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((o) => (
                  <tr key={o.id} className="table-row">
                    <td className="py-3 px-3 font-medium" style={{ color: 'var(--text-primary)' }}>{o.orderNumber}</td>
                    <td className="py-3 px-3" style={{ color: 'var(--text-muted)' }}>{typeLabels[o.prostheticType] || o.prostheticType}</td>
                    <td className="py-3 px-3" style={{ color: 'var(--text-primary)' }}>{o.dentist.fullName}</td>
                    <td className="py-3 px-3" style={{ color: 'var(--text-muted)' }}>{o.patientName || '—'}</td>
                    <td className="py-3 px-3 text-xs" style={{ color: 'var(--text-muted)' }}>{o.toothNumbers} / {o.shade.replace('_','.')}</td>
                    <td className="py-3 px-3"><Badge variant={statusVariants[o.status] || 'secondary'}>{statusLabels[o.status] || o.status}</Badge></td>
                    <td className="py-3 px-3">
                      {o.priority === 'urgent' ? <span className="badge-danger">Acil</span> : o.priority === 'high' ? <span className="badge-warning">Yüksek</span> : <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{o.priority === 'low' ? 'Düşük' : 'Normal'}</span>}
                    </td>
                    <td className="py-3 px-3 text-xs" style={{ color: 'var(--text-muted)' }}>{o.dueDate ? new Date(o.dueDate).toLocaleDateString('tr-TR') : '—'}</td>
                    <td className="py-3 px-3 text-right font-medium" style={{ color: 'var(--text-primary)' }}>{o.price > 0 ? `₺${o.price.toLocaleString('tr-TR')}` : '—'}</td>
                    <td className="py-3 px-3 text-right">
                      <button onClick={() => handleDelete(o.id)} className="text-red-400 hover:text-red-600 text-xs">Sil</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
