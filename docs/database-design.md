# Draf Reka Bentuk Database

Oracle Autonomous Database 26ai. Login diurus oleh OCI Identity Domains, jadi **tiada password disimpan**. Role datang daripada group OCI.

| Table | Column | Tahap |
|---|---|---|
| `clinics` | id, name | A |
| `providers` | id, clinic_id (FK), identity_id (unique, boleh kosong), email (unique), full_name, specialty, phone | A |
| `patients` | id, clinic_id (FK, klinik yang mendaftarkan), identity_id (unique, boleh kosong), email (unique), full_name, date_of_birth, phone | A |
| `appointments` | id, patient_id (FK), provider_id (FK), start_time, status, reason, symptoms, video_link, created_at, updated_at | A |
| `sessions` | session_id, data, expires_at | A |
| `schedule_slots` | id, provider_id (FK), start_time, is_open | B |
| `symptom_analyses` | id, appointment_id (FK, unique), key_phrases, masked_text, status, created_at | B |
| `consultation_notes` | id, appointment_id (FK, unique), notes, prescription, created_at | B |

## Peraturan
- `identity_id` diisi semasa login pertama, dipadankan melalui email.
- Slot tetap 30 minit. Seorang doktor tak boleh ada dua appointment aktif pada masa yang sama (unique index yang abaikan `CANCELLED`).
- `status`: `PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`.
- Padam appointment akan padam hasil AI dan nota konsultasinya.
- Pesakit atau provider yang masih ada appointment (termasuk yang dibatalkan) tak boleh dipadam. Papar mesej jelas.
- `video_link` ialah link dummy berlabel "Demo".

## Akses ikut role

| Rekod | Patient | Healthcare Provider |
|---|---|---|
| Appointment | Buat, lihat, ubah, batalkan milik sendiri | CRUD untuk appointment sendiri |
| Pesakit | Lihat dan ubah profil sendiri | CRUD untuk pesakit klinik sendiri atau yang ada appointment dengannya |
| Provider | Lihat senarai doktor | CRUD untuk provider klinik sama; tak boleh padam diri sendiri |
| Nota dan preskripsi | Lihat milik sendiri | CRUD untuk appointment sendiri |
