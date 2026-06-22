'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import MolarNav from '@/components/molar-nav';
import { LoadingState, ErrorState, EmptyState } from '@/components/states';
import { Badge } from '@/components/ui/badge';
import { Package, Plus, X, Search, AlertTriangle } from 'lucide-react';

interface Material {
  id: string; name: string; category: string; unit: string;
  currentStock: number; minStock: number; unitPrice: number;
  supplier: string; lotNumber: string; expiresAt: string | null;
  _count: { usages: number };
}

const catLabels: Record<string, string> = {
  ceramic: 'Seramik', metal_alloy: 'Metal Alaşım', acrylic: 'Akrilik',
  composite: 'Kompozit', impression: 'Ölçü', wax: 'Mum',
  investment: 'Revetman', abrasive: 'Aşındırıcı', adhesive: 'Yapıştırıcı', other: 'Diğer',
};

export default function MaterialsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'ceramic', unit: 'gram', currentStock: '', minStock: '', unitPrice: '', supplier: '', lotNumber: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) { router.replace('/login'); return; }
    if (user) loadMaterials();
  }, [user, authLoading, router]);

  const loadMaterials = async () => {
    try { setLoading(true); setMaterials(await api.materials.list() as Material[]); } catch (err: unknown) { setError(err instanceof Error ? err.message : 'Yüklenemedi'); } finally { setLoading(false); }
  };

  const handleCreate = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await api.materials.create({
        ...form,
        currentStock: form.currentStock ? parseFloat(form.currentStock) : 0,
        minStock: form.minStock ? parseFloat(form.minStock) : 0,
        unitPrice: form.unitPrice ? parseFloat(form.unitPrice) : 0,
      } as unknown as Record<string, unknown>);
      setShowForm(false);
      setForm({ name: '', category: 'ceramic', unit: 'gram', currentStock: '', minStock: '', unitPrice: '', supplier: '', lotNumber: '' });
      loadMaterials();
    } catch (err: unknown) { setError(err instanceof Error ? err.message : 'Oluşturulamadı'); } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu malzemeyi silmek istediğinize emin misiniz?')) return;
    try { await api.materials.delete(id); loadMaterials(); } catch (err: unknown) { setError(err instanceof Error ? err.message : 'Silinemedi'); }
  };

  const filtered = materials.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()) || m.supplier.toLowerCase().includes(search.toLowerCase()));

  if (authLoading) return null;

  return (
    <div className="min-h-screen lg:pl-64">
      <MolarNav />
      <main className="p-6 lg:p-8 pt-20 lg:pt-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>Malzemeler</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Laboratuvar malzeme envanterini yönetin</p>
          </div>
          <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> Yeni Malzeme</button>
        </div>

        {showForm && (
          <div className="card mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Yeni Malzeme</h3>
              <button onClick={() => setShowForm(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="Malzeme Adı *" />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
                {Object.entries(catLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="input-field" placeholder="Birim" />
              <input type="number" value={form.currentStock} onChange={(e) => setForm({ ...form, currentStock: e.target.value })} className="input-field" placeholder="Mevcut Stok" />
              <input type="number" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: e.target.value })} className="input-field" placeholder="Min. Stok" />
              <input type="number" step="0.01" value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: e.target.value })} className="input-field" placeholder="Birim Fiyat (TL)" />
              <input value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} className="input-field" placeholder="Tedarikçi" />
              <input value={form.lotNumber} onChange={(e) => setForm({ ...form, lotNumber: e.target.value })} className="input-field" placeholder="Lot No" />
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
            <input value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-9" placeholder="Malzeme veya tedarikçi ara..." />
          </div>
        </div>

        {loading && <LoadingState />}
        {error && <ErrorState message={error} onRetry={loadMaterials} />}
        {!loading && !error && filtered.length === 0 && <EmptyState title="Henüz malzeme yok" description="Laboratuvar malzemelerinizi ekleyin" icon={Package} />}

        {!loading && filtered.length > 0 && (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="table-header text-left pb-3 px-3">Malzeme</th>
                  <th className="table-header text-left pb-3 px-3">Kategori</th>
                  <th className="table-header text-right pb-3 px-3">Stok</th>
                  <th className="table-header text-right pb-3 px-3">Min.</th>
                  <th className="table-header text-right pb-3 px-3">Birim Fiyat</th>
                  <th className="table-header text-left pb-3 px-3">Tedarikçi</th>
                  <th className="table-header text-left pb-3 px-3">Durum</th>
                  <th className="table-header text-right pb-3 px-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => {
                  const lowStock = m.currentStock <= m.minStock && m.minStock > 0;
                  return (
                    <tr key={m.id} className="table-row">
                      <td className="py-3 px-3">
                        <div className="font-medium" style={{ color: 'var(--text-primary)' }}>{m.name}</div>
                        {m.lotNumber && <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Lot: {m.lotNumber}</div>}
                      </td>
                      <td className="py-3 px-3"><Badge variant="secondary">{catLabels[m.category] || m.category}</Badge></td>
                      <td className="py-3 px-3 text-right font-medium" style={{ color: lowStock ? 'var(--danger)' : 'var(--text-primary)' }}>{m.currentStock} {m.unit}</td>
                      <td className="py-3 px-3 text-right text-xs" style={{ color: 'var(--text-muted)' }}>{m.minStock} {m.unit}</td>
                      <td className="py-3 px-3 text-right" style={{ color: 'var(--text-primary)' }}>₺{m.unitPrice.toFixed(2)}</td>
                      <td className="py-3 px-3" style={{ color: 'var(--text-muted)' }}>{m.supplier || '—'}</td>
                      <td className="py-3 px-3">
                        {lowStock ? (
                          <span className="badge-danger flex items-center gap-1 w-fit"><AlertTriangle className="w-3 h-3" />Düşük Stok</span>
                        ) : (
                          <span className="badge-success">Yeterli</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button onClick={() => handleDelete(m.id)} className="text-red-400 hover:text-red-600 text-xs">Sil</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
