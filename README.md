# Latihan Ujian

Situs belajar dan latihan soal ujian per mata kuliah (Astro), juga tersedia sebagai aplikasi Android (Capacitor).

- **Web:** https://mardiansyahgunting168.github.io/practice-test/
- **Android APK:** https://github.com/mardiansyahgunting168/practice-test/releases/latest/download/latihan-ujian.apk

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
npm run build:android  # build untuk APK + cap sync android
cd android && ./gradlew assembleDebug   # APK di android/app/build/outputs/apk/debug/
```

## CI/CD

`.github/workflows/deploy.yml` berjalan di setiap push ke `main`:

1. Validasi soal, build web, deploy ke GitHub Pages.
2. Build APK Android, terbitkan sebagai GitHub Release (`latihan-ujian.apk`).

Sekali saja: aktifkan **Settings → Pages → Source: GitHub Actions**.

Opsional: agar APK baru bisa meng-update aplikasi lama tanpa uninstall, simpan keystore tetap sebagai secret
`ANDROID_DEBUG_KEYSTORE` (base64 dari `debug.keystore`).

File materi asli (`.docx`, `.pptx`) tidak ikut di-commit.
