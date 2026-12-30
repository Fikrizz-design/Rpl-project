// Aktifkan akun: node scripts/set-claims.mjs email@sekolah.id teacher|student
import { readFileSync } from 'node:fs'
import { initializeApp, cert } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
const [email, role] = process.argv.slice(2)
if (!email || !['teacher', 'student'].includes(role)) throw new Error('Pakai: <email> teacher|student')
initializeApp({ credential: cert(JSON.parse(readFileSync('serviceAccount.json', 'utf8'))) })
const user = await getAuth().getUserByEmail(email)
await getAuth().setCustomUserClaims(user.uid, { role: 'authenticated', app_role: role })
console.log('Aktif:', email, role)
