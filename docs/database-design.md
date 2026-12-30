# Draf Reka Bentuk Database

Oracle Autonomous Database. Semua `id` dijana automatik.

| Table | Column |
|---|---|
| `users` | id (PK), email (unique), password_hash, role (`PROVIDER`/`PATIENT`), created_at |
| `patients` | id (PK), user_id (FK, unique), full_name, date_of_birth, phone, blood_type, allergies |
| `providers` | id (PK), user_id (FK, unique), full_name, specialty, clinic_name, phone |
| `appointments` | id (PK), patient_id (FK), provider_id (FK), start_time, reason, status, video_link, created_at, updated_at |
| `consultation_notes` | id (PK), appointment_id (FK, unique), diagnosis, prescription, created_at |
| `sessions` | session_id (PK), data, expires_at |

## Hubungan

```
users 1──1 patients  1──* appointments *──1 providers 1──1 users
                             1
                             └──0..1 consultation_notes
```

## Peraturan

- `status`: `PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`
- Seorang doktor tak boleh ada dua temujanji aktif pada masa yang sama.
- Padam temujanji akan padam nota konsultasinya.
- Pesakit/doktor yang masih ada temujanji tak boleh dipadam.

## Akses ikut peranan

| Rekod | Patient | Healthcare Provider |
|---|---|---|
| Temujanji | CRUD milik sendiri | Baca, kemas kini, padam temujanji dengan dia; cipta untuk pesakit |
| Profil pesakit | Daftar, baca, kemas kini sendiri | CRUD (baca/kemas kini/padam terhad kepada pesakit dia atau yang dia daftarkan) |
| Profil doktor | Baca sahaja | Baca, kemas kini, padam sendiri |
| Nota dan preskripsi | Baca sendiri | CRUD untuk temujanji dia |

Nota: untuk had "yang dia daftarkan", `patients` perlukan column `created_by_provider_id`.
