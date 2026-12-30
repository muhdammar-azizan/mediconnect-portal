# Rancangan Kerja

Deadline: **3 Januari 2027**

| Tarikh | Kerja |
|---|---|
| 31 Dis | Rancangan, reka bentuk database, sediakan VM dan Autonomous Database |
| 1 Jan | Login, role, CRUD, interface |
| 2 Jan | Deploy ke VM, HTTPS, ujian |
| 3 Jan | Screenshot, baiki bug, hantar |

## Susunan folder

```
mediconnect-portal/
├── src/
│   ├── server.js
│   ├── app.js
│   ├── config/        # env and database pool
│   ├── middleware/    # auth, role check, CSRF, errors
│   ├── routes/        # auth, patient, provider, appointment
│   ├── services/      # SQL queries and business rules
│   ├── views/         # EJS templates
│   └── public/        # CSS and images
├── db/
│   ├── schema.sql
│   └── seed.js        # dummy data only
├── deploy/            # nginx and systemd config
├── docs/
├── .env.example
├── .gitignore         # .env, wallet/, *.pem, *.key, node_modules/
└── package.json
```
