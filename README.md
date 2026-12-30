# RPL Mentor (React + Vite + Capacitor)
Perlu Node 18+, JDK 17, Android Studio.

1. `npm install`
2. `npm run build`
3. Sekali saja: `npx cap add android`. Setelah itu: `npm run sync`
4. `npx cap open android`
5. Android Studio: Build > Generate Signed App Bundle / APK > APK > release

Icon dan splash: taruh `assets/logo.png` (1024x1024), lalu `npx @capacitor/assets generate --android`.

## Setup cloud
1. Firebase: aktifkan Authentication (Email/Password) dan Firestore, pasang `firestore.rules`.
2. Supabase: Authentication > Third-Party Auth > Firebase (isi Project ID), lalu jalankan `supabase/schema.sql`.
3. Salin `.env.example` ke `.env` dan isi (di Vercel: Environment Variables).
4. Siswa/guru daftar di aplikasi, lalu admin mengaktifkan dengan `scripts/set-claims.mjs`.
   `serviceAccount.json` diunduh dari Firebase > Service accounts. JANGAN di-commit atau dibagikan.

## Unduh APK
1. Upload isi folder ini ke repo GitHub (termasuk `.github`), tanpa `.env` dan `serviceAccount.json`.
2. Settings > Secrets and variables > Actions: tambahkan 6 variabel `VITE_` Firebase/Supabase.
3. Tab Actions > Build APK > Run workflow. APK muncul di halaman Releases.
4. Untuk tombol unduh di web (repo publik), isi di Vercel:
   `VITE_APK_URL=https://github.com/USER/REPO/releases/latest/download/rpl-mentor.apk`

APK ini versi debug untuk uji coba; uninstall versi lama sebelum memasang yang baru.

---
Credit by Fikri X Rpl

## Fitur server
1. SQL Editor: jalankan `supabase/02_full.sql`.
2. `npx supabase login` lalu `npx supabase link --project-ref REF`
3. `npx supabase secrets set ANTHROPIC_API_KEY=... JUDGE0_URL=... JUDGE0_TOKEN=...`
4. `npx supabase functions deploy ai-verify run-code --no-verify-jwt` (token tetap diperiksa di dalam fungsi)

AI mengirim foto kiriman siswa ke API Anthropic (berbayar). C++/PHP butuh server Judge0.

## Status (belum diuji)
Notifikasi hanya saat aplikasi terbuka. Belum: push (FCM), crop, kelola project, shadcn/ui, test.
