# Rancangan Kerja

Deadline: **3 Januari 2027**. Bina hanya selepas inspirasi interface, logo dan arahan "mula bina".

## Keutamaan

| Tahap | Kerja |
|---|---|
| Awal sekali | Uji SSH, sambungan database, login group dan JWKS |
| A (wajib) | CRUD appointment, pesakit dan provider; login dua role; database cloud; URL awam |
| B (selepas A) | Symptom Analyser, slot jadual, nota dan preskripsi, halaman awam senarai doktor |
| C (jika sempat) | Pendaftaran sendiri |

Ciri lain tidak ditambah tanpa bertanya.

## Jadual

| Tarikh | Kerja |
|---|---|
| 1 Jan | Ujian awal, table, login, CRUD |
| 2 Jan | Siapkan A, deploy dan HTTPS, kemudian B |
| 3 Jan | Ujian akhir, screenshot, hantar |

## Halaman

| Untuk | Halaman |
|---|---|
| Semua | Utama, login/logout, ralat 403/404 |
| Patient | Dashboard, profil, cari doktor, appointment (senarai, buat, ubah, detail) |
| Provider | Dashboard/jadual, appointment, pesakit (CRUD), provider (CRUD) |

## Susunan folder

```
mediconnect-portal/
├── src/
│   ├── server.js
│   ├── app.js
│   ├── config/        # env and database pool
│   ├── middleware/    # auth, role check, CSRF, errors
│   ├── routes/        # auth, patient, provider, appointment
│   ├── services/      # SQL queries, OIDC, AI
│   ├── views/         # EJS templates
│   └── public/        # CSS and images
├── db/                # schema.sql, seed script (dummy data only)
├── deploy/            # nginx and systemd config
└── docs/
```
