# MolarWorks — Deployment Dokümanı

## Canlı URL'ler

| Ortam | URL |
|-------|-----|
| Frontend (Vercel) | https://molarworks.vercel.app |
| Backend API (Railway) | https://molarworks-backend-production.up.railway.app/api |
| Health Check | https://molarworks-backend-production.up.railway.app/api/health |
| Google IDX | https://idx.google.com/import?url=https://github.com/gorkemkyolai0666/molarworks |

## Bulut Canlı Önizleme Linki
https://idx.google.com/import?url=https://github.com/gorkemkyolai0666/molarworks

## Demo Hesap

| Alan | Değer |
|------|-------|
| E-posta | demo@dislaboratuvar.com.tr |
| Şifre | demo123456 |
| Laboratuvar | Anadolu Dental Laboratuvarı |
| Rol | admin |

## Ortam Değişkenleri

### Backend
| Değişken | Açıklama |
|----------|----------|
| DATABASE_URL | PostgreSQL bağlantı URL'si |
| JWT_SECRET | JWT imzalama anahtarı |
| FRONTEND_URL | Frontend URL (CORS) |
| PORT | API sunucu portu (4544) |

### Frontend
| Değişken | Açıklama |
|----------|----------|
| NEXT_PUBLIC_API_URL | Backend API URL'si |

## CI/CD Pipeline
- GitHub Actions ile otomatik build/test
- `main` branch'e push → provision job çalışır
- Railway + Vercel otomatik deployment

## Altyapı
- **Railway**: NestJS backend + PostgreSQL 16
- **Vercel**: Next.js frontend (rootDirectory: frontend)
- Org-level secrets: GH_PAT, RAILWAY_API_TOKEN, VERCEL_TOKEN, JWT_SECRET
