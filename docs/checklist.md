# Senarai Semak Prototaip

## Ujian awal
- [ ] SSH ke VM
- [ ] Sambungan database dari laptop dan VM
- [ ] Group ada dalam ID token atau userinfo
- [ ] JWKS boleh dibaca (tiada ralat 401)

## A. Wajib
- [ ] CRUD appointment, pesakit dan provider
- [ ] Delete memadam baris sebenar
- [ ] Padam pesakit yang ada appointment dihalang
- [ ] Login dan logout melalui OCI, dua role
- [ ] Session dan role disemak di server pada setiap request
- [ ] Pesakit hanya akses data sendiri
- [ ] Dibuka melalui URL awam dengan HTTPS

## B. Selepas A
- [ ] Symptom Analyser ("Not a diagnosis", PII disembunyikan penuh, booking tetap berjaya jika AI gagal)
- [ ] Slot jadual
- [ ] Nota dan preskripsi
- [ ] Halaman awam senarai doktor

## C. Jika sempat
- [ ] Pendaftaran sendiri

## Keselamatan
- [ ] Bind variables, CSRF token, cookie selamat
- [ ] State, nonce dan PKCE semasa login
- [ ] User database khas, bukan ADMIN
- [ ] Tiada .env, password, client secret atau SSH key dalam git
- [ ] Data dummy sahaja

## Bukti screenshot
- [ ] Setiap operasi CRUD: web UI dan database console
- [ ] Paparan doktor dan pesakit sebelah-menyebelah
- [ ] OCI Console (public IP) dan browser (URL awam)
