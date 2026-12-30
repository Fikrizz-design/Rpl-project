import { Capacitor } from '@capacitor/core'
export function Credit() {
  const apk = import.meta.env.VITE_APK_URL
  return (<footer className="space-y-2 py-4 text-center text-sm">
    {apk && !Capacitor.isNativePlatform() && <a href={apk} className="block rounded-lg bg-accent p-3 font-semibold text-ink">Unduh aplikasi Android (APK)</a>}
    <p>Credit by Fikri X Rpl</p>
  </footer>)
}
