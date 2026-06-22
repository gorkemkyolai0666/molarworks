# MolarWorks — Ürün Gereksinim Dokümanı

## Vizyon
Diş protez laboratuvarları için uçtan uca dijital operasyon yönetim platformu.

## Hedef Kitle
- Küçük ve orta ölçekli diş protez laboratuvarları
- Bağımsız diş teknisyenleri
- Laboratuvar yöneticileri ve muhasebe ekipleri

## Temel Özellikler

### 1. Sipariş Yönetimi
- Kron, köprü, protez, implant, veneer, inley/onley, gece plağı sipariş türleri
- Diş numarası ve renk (shade) seçimi
- Öncelik seviyeleri (acil, yüksek, normal, düşük)
- Otomatik üretim aşamaları oluşturma

### 2. Üretim Takibi
- 6 aşamalı üretim pipeline: Ölçü Alımı → Model Döküm → Altyapı Döküm → Porselen Kaplama → Cilalama → Kalite Kontrol
- Teknisyen atama
- Gerçek zamanlı ilerleme yüzdesi
- Sipariş durumu otomatik güncelleme

### 3. Diş Hekimi Yönetimi
- Klinik bilgileri, iletişim detayları
- Sipariş ve fatura geçmişi
- Portföy analizi

### 4. Malzeme Envanteri
- Kategori bazlı malzeme takibi (seramik, metal, akrilik, vb.)
- Minimum stok uyarıları
- Tedarikçi ve lot takibi
- Sipariş başına malzeme kullanımı

### 5. Faturalama
- Otomatik KDV hesaplama (%20)
- Fatura durumu takibi (taslak → gönderildi → ödendi)
- Sipariş bazlı fatura kalemleri
- Hekim bazlı fatura raporlama

### 6. Dashboard
- Aktif sipariş, acil sipariş, teslime hazır sayıları
- Aylık gelir
- Düşük stok uyarıları
- Son siparişler tablosu

## Tasarım Yönü
**Precision Engineering** — Temiz, yapılandırılmış, tıbbi seviye arayüz.
- Font: Inter
- Ana renk: Steel Blue (#1E40AF)
- Vurgu: Warm Gold (#D97706)
- Arka plan: Slate serisi

## Teknoloji Stack
- Backend: NestJS, Prisma ORM, PostgreSQL
- Frontend: Next.js 14, TypeScript, Tailwind CSS
- Auth: JWT (passport-jwt)
- CI/CD: GitHub Actions
- Deploy: Railway (backend + PostgreSQL) + Vercel (frontend)

## Demo Hesap
- E-posta: demo@dislaboratuvar.com.tr
- Şifre: demo123456
- Laboratuvar: Anadolu Dental Laboratuvarı
