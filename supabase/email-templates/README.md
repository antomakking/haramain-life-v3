# Template email Haramain Life (Supabase Auth)

Tempel di **Authentication → Emails → Templates** (perlu Custom SMTP aktif pada paket Free).

| Template Supabase | File | Subject |
|---|---|---|
| Confirm signup | `confirm-signup.html` | Konfirmasi email Anda — Haramain Life |
| Reset password | `reset-password.html` | Atur ulang kata sandi — Haramain Life |
| Magic link | `magic-link.html` | Tautan masuk — Haramain Life |
| Change email address | `change-email.html` | Konfirmasi perubahan email — Haramain Life |

Variabel `{{ .ConfirmationURL }}`, `{{ .Email }}`, `{{ .NewEmail }}` diisi otomatis oleh Supabase — jangan diubah.
Logo diambil dari `https://haramain-life-v3.vercel.app/logo.png`.
