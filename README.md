# RPL Mentor (React + Vite + Capacitor)
Perlu Node 18+, JDK 17, Android Studio.

1. `npm install`
2. `npm run build`
3. Sekali saja: `npx cap add android`. Setelah itu: `npm run sync`
4. `npx cap open android`
5. Android Studio: Build > Generate Signed App Bundle / APK > APK > release

Icon dan splash: taruh `assets/logo.png` (1024x1024), lalu `npx @capacitor/assets generate --android`.

## Status (belum diuji build)
Demo satu perangkat: ganti peran Guru/Siswa lewat Keluar. Login bukan autentikasi sungguhan.
Ada: tugas, foto/unggah, kirim, review rubrik, Learning Gate, asesmen, poin, progres, notifikasi lokal, riwayat, editor multi-file, run HTML/JS/SQL, materi teks dari guru, mode gelap.
Belum: AI verification, sinkron antar-HP/backend, runtime Python/C++/PHP, kelola project penuh, crop/rotate, shadcn/ui, upload file materi, ikon/splash, test.
