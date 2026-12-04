# Latihan Ujian

Situs belajar dan latihan soal ujian per mata kuliah (Astro). Tampilan menyesuaikan layar HP.

- **Web:** https://mardiansyahgunting168.github.io/practice-test/

## Isi

Setiap mata kuliah punya ringkasan materi per sesi (poin penting, rumus, tautan video) dan 100 soal pilihan ganda.
Kalau jawaban salah, langsung muncul hint dan logika jawabannya. Soal yang pernah salah bisa diulang khusus.

Data ada di `src/data/courses/<slug>.json`, satu file per mata kuliah. Tambah mata kuliah baru = tambah satu file JSON
dengan skema yang sama. Cek dengan `npm run validate`.

## Perintah

```sh
npm install
npm run dev            # http://localhost:4321/practice-test/
npm run build          # validasi data + build web ke dist/
```

## CI/CD

`.github/workflows/deploy.yml` berjalan di setiap push ke `main`:

Validasi soal, build web, deploy ke GitHub Pages.

Sekali saja: aktifkan **Settings → Pages → Source: GitHub Actions**.

File materi asli (`.docx`, `.pptx`) tidak ikut di-commit.
