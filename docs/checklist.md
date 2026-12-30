# Senarai Semak Prototaip

## CRUD (10 markah)
- [ ] Temujanji: create, read, update, delete
- [ ] Rekod pesakit/provider: create, read, update, delete
- [ ] Data disimpan dalam Autonomous Database
- [ ] Screenshot UI dan database console untuk setiap operasi

## Login dan role (5 markah)
- [ ] Daftar, log masuk, log keluar
- [ ] Password di-hash
- [ ] Session disemak pada setiap page yang dilindungi
- [ ] Role disemak di backend
- [ ] Pesakit tak boleh buka page doktor atau rekod orang lain
- [ ] Screenshot bersebelahan: doktor lawan pesakit

## Deployment (5 markah)
- [ ] App hidup di OCI VM
- [ ] Boleh dibuka melalui IP awam atau domain
- [ ] Screenshot OCI Console (IP) dan browser (URL sama)

## Keselamatan
- [ ] Semua SQL guna bind variable
- [ ] Output EJS di-escape (`<%= %>`)
- [ ] CSRF token pada semua form
- [ ] Had cubaan log masuk
- [ ] Tiada password, .env, key atau wallet dalam git
- [ ] Data dummy sahaja
