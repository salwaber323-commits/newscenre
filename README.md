# 📰 Pusat Manajemen Berita (News Center)

Sistem pusat untuk mengelola berita dari banyak website LMS (Learning Management System). Admin dapat membuat, mengedit, dan menghapus berita di satu dashboard pusat. Setiap website LMS dapat mengambil berita lewat API publik.

## 🚀 Teknologi yang Digunakan

- **Framework**: Next.js 14 (TypeScript, App Router)
- **UI Library**: TailwindCSS + shadcn/ui
- **Database & Auth**: Supabase (PostgreSQL, Auth, Edge Functions)
- **Icons**: lucide-react
- **Deployment**: Vercel (frontend) + Supabase (backend)

## 📁 Struktur Aplikasi

```
├── app/
│   ├── login/              # Halaman login admin
│   ├── dashboard/          # Dashboard admin (protected)
│   │   ├── news/           # Manajemen berita
│   │   └── schools/        # Manajemen sekolah
│   └── news/               # Halaman publik berita
│       ├── page.tsx        # Daftar berita
│       └── [id]/           # Detail berita
├── components/             # Komponen UI
│   ├── Navbar.tsx
│   ├── Sidebar.tsx
│   ├── NewsCard.tsx
│   ├── NewsForm.tsx
│   ├── SchoolForm.tsx
│   └── MarkdownRenderer.tsx
├── lib/
│   ├── supabase.ts         # Supabase client & types
│   └── auth.ts             # Auth utilities
└── supabase/
    └── functions/
        └── get-news/       # Edge Function untuk API publik
```

## 🎯 Fitur Utama

### 1️⃣ Autentikasi Admin
- ✅ Login dengan email & password (Supabase Auth)
- ✅ Protected routes untuk dashboard
- ✅ Logout functionality

### 2️⃣ Manajemen Sekolah
- ✅ CRUD sekolah/LMS
- ✅ Auto-generate API key untuk setiap sekolah
- ✅ Copy API key ke clipboard
- ✅ Field: nama, domain, api_key

### 3️⃣ Manajemen Berita
- ✅ CRUD berita dengan form lengkap
- ✅ Rich text dengan Markdown support
- ✅ Upload URL gambar untuk thumbnail
- ✅ Kategori berita
- ✅ Target sekolah (multi-select)
- ✅ Status: Draft atau Publikasi
- ✅ Filter & search berita

### 4️⃣ Halaman Publik
- ✅ Daftar berita yang dipublikasi
- ✅ Card design dengan gambar, judul, kategori, tanggal
- ✅ Detail berita dengan Markdown rendering
- ✅ SEO metadata
- ✅ Responsive design

### 5️⃣ API Publik
- ✅ Supabase Edge Function: `/functions/v1/get-news`
- ✅ Autentikasi dengan API key
- ✅ Filter berita berdasarkan target sekolah
- ✅ Return JSON format

## 📝 Checklist Pengembangan Selanjutnya

### Setup Awal
- [ ] Buat akun admin pertama di Supabase Auth Dashboard
- [ ] Test login ke `/login` dengan akun admin
- [ ] Verifikasi redirect ke dashboard setelah login

### Database & Content
- [ ] Tambah beberapa sekolah di `/dashboard/schools`
- [ ] Simpan API key sekolah untuk testing
- [ ] Buat berita pertama di `/dashboard/news`
- [ ] Pilih target sekolah untuk berita
- [ ] Publikasikan berita pertama
- [ ] Verifikasi berita muncul di `/news`
- [ ] Test detail berita di `/news/[id]`

### Testing API
- [ ] Test Edge Function dengan Postman/curl:
  ```bash
  curl -X GET "https://uviqfmuplgwsxbgwxnkn.supabase.co/functions/v1/get-news?school_id=https://lms.sekolah.sch.id" \
    -H "Authorization: Bearer YOUR_API_KEY"
  ```
- [ ] Verifikasi response JSON benar
- [ ] Test dengan sekolah yang tidak ada target berita
- [ ] Test dengan API key yang salah

### Integrasi LMS
- [ ] Buat dokumentasi API untuk developer LMS
- [ ] Contoh kode integrasi untuk berbagai platform
- [ ] Test integrasi dengan LMS sekolah pertama
- [ ] Validasi berita muncul di LMS

### UI/UX Enhancement
- [ ] Review responsive design di mobile
- [ ] Test dark mode (jika diaktifkan)
- [ ] Optimize loading states
- [ ] Add skeleton loaders
- [ ] Improve error handling UI
- [ ] Add success animations
- [ ] Improve image handling (lazy load, placeholders)

### Security & Performance
- [ ] Review RLS policies di Supabase
- [ ] Test unauthorized access ke dashboard
- [ ] Test API dengan berbagai edge cases
- [ ] Optimize database queries
- [ ] Add rate limiting untuk API (Supabase dashboard)
- [ ] Review CORS settings

### Additional Features
- [ ] Pagination untuk daftar berita
- [ ] Rich text editor untuk konten berita (TipTap/Quill)
- [ ] Upload gambar langsung ke Supabase Storage
- [ ] Email notification untuk sekolah saat ada berita baru
- [ ] Analytics dashboard (views, clicks)
- [ ] Export berita ke PDF
- [ ] Scheduled publishing
- [ ] Duplicate berita
- [ ] Bulk operations
- [ ] Archive/trash functionality

### Deployment
- [ ] Setup production environment di Vercel
- [ ] Configure environment variables
- [ ] Setup custom domain (optional)
- [ ] Configure Supabase production settings
- [ ] Test production build
- [ ] Setup monitoring & alerts
- [ ] Configure backup strategy

### Documentation
- [ ] Update README dengan production URLs
- [ ] Buat user guide untuk admin
- [ ] Buat API documentation untuk developer LMS
- [ ] Add troubleshooting section
- [ ] Create video tutorials (optional)

### Maintenance
- [ ] Setup regular database backups
- [ ] Monitor API usage
- [ ] Review and update dependencies
- [ ] Performance monitoring
- [ ] User feedback collection

## 🔐 Autentikasi

### Membuat Admin User
1. Buka Supabase Dashboard
2. Pergi ke Authentication > Users
3. Klik "Add User"
4. Masukkan email dan password
5. Klik "Create User"

### Login
- URL: `/login`
- Gunakan email dan password yang sudah dibuat
- Setelah login akan redirect ke `/dashboard/news`

## 🗄️ Database Schema

### Table: `schools`
| Column    | Type   | Description           |
|-----------|--------|-----------------------|
| id        | uuid   | Primary key           |
| name      | text   | Nama sekolah          |
| domain    | text   | Domain LMS (unique)   |
| api_key   | text   | API key (auto-generated, unique) |
| created_at| timestamptz | Waktu dibuat     |

### Table: `news`
| Column         | Type        | Description                    |
|----------------|-------------|--------------------------------|
| id             | uuid        | Primary key                    |
| title          | text        | Judul berita                   |
| content        | text        | Isi berita (Markdown)          |
| category       | text        | Kategori berita (nullable)     |
| image_url      | text        | URL gambar thumbnail (nullable)|
| target_schools | uuid[]      | Array ID sekolah target        |
| published_at   | timestamptz | Waktu publikasi (nullable)     |
| created_by     | uuid        | ID admin pembuat               |
| created_at     | timestamptz | Waktu dibuat                   |
| updated_at     | timestamptz | Waktu update terakhir          |

## 🔌 API Publik

### Endpoint
```
GET https://uviqfmuplgwsxbgwxnkn.supabase.co/functions/v1/get-news
```

### Parameters
- `school_id`: Domain sekolah (required)

### Headers
- `Authorization`: Bearer `{API_KEY}` (required)

### Example Request
```bash
curl -X GET "https://uviqfmuplgwsxbgwxnkn.supabase.co/functions/v1/get-news?school_id=https://lms.sekolah.sch.id" \
  -H "Authorization: Bearer xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

### Example Response
```json
[
  {
    "id": "uuid",
    "title": "Judul Berita",
    "content": "Isi berita dalam Markdown...",
    "category": "Pengumuman",
    "image_url": "https://example.com/image.jpg",
    "published_at": "2025-10-21T10:00:00Z"
  }
]
```

### Error Responses
- `400`: Missing school_id or API key
- `401`: Invalid API key or school not found
- `500`: Internal server error

## 🚀 Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 🌐 Environment Variables

File `.env` sudah dikonfigurasi dengan:
```
NEXT_PUBLIC_SUPABASE_URL=https://uviqfmuplgwsxbgwxnkn.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

## 📖 Markdown Support

Berita mendukung format Markdown:
- **Bold**: `**text**`
- *Italic*: `*text*`
- Headings: `# H1`, `## H2`, `### H3`
- Links: `[text](url)`
- Lists: `- item` atau `1. item`
- Code: `` `code` ``
- Blockquotes: `> quote`

## 🎨 Design

- **Color Scheme**: Blue & Slate
- **Font**: Inter
- **Components**: shadcn/ui
- **Responsive**: Mobile-first approach
- **Accessibility**: Semantic HTML & ARIA labels

## 📱 Routes

### Public
- `/` - Redirect ke /news
- `/news` - Daftar berita publik
- `/news/[id]` - Detail berita
- `/login` - Login admin

### Protected (Dashboard)
- `/dashboard/news` - Manajemen berita
- `/dashboard/schools` - Manajemen sekolah

## 🔒 Security

- ✅ Row Level Security (RLS) enabled
- ✅ API key authentication
- ✅ Protected routes dengan auth check
- ✅ Input validation
- ✅ XSS protection dengan Markdown sanitization

## 📞 Support

Untuk masalah atau pertanyaan, silakan buat issue di repository ini.

## 📄 License

MIT License

---

**Built with ❤️ using Next.js & Supabase**
#   n e w s c e n r e  
 #   n e w s c e n r e  
 