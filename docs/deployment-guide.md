# Panduan Deploy ke OCI VM (Ubuntu)

## 1. Buka port
- VCN Security List / NSG: benarkan TCP 80 dan 443. Port 22 untuk IP anda sahaja. Jangan buka 3000.
- Dalam VM (image Ubuntu OCI ada iptables sendiri):

```bash
sudo iptables -I INPUT -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT -p tcp --dport 443 -j ACCEPT
sudo netfilter-persistent save
```

## 2. Pasang perisian

```bash
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt-get install -y nodejs git nginx
```

## 3. Sambung ke Autonomous Database
- Guna node-oracledb Thin mode (tak perlu Oracle Client).
- Muat turun wallet dari OCI Console, salin ke VM di luar folder project, contoh `/opt/mediconnect/wallet`.
- Had akses database kepada IP VM jika boleh.

## 4. Ambil code dan set environment

```bash
git clone <repo-url> mediconnect-portal
cd mediconnect-portal
npm ci --omit=dev
cp .env.example .env   # fill in real values, then: chmod 600 .env
```

## 5. Jalankan sebagai service
Guna systemd supaya app hidup semula selepas reboot. Fail config akan disediakan dalam `deploy/`.

## 6. Nginx
Nginx terima port 80/443 dan hantar ke `http://127.0.0.1:3000`.

## 7. HTTPS
Perlukan domain (boleh guna subdomain percuma seperti DuckDNS) yang menghala ke IP VM.

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d <your-domain>
```

## Perhatian
Autonomous Database Always Free akan berhenti sendiri selepas 7 hari tak digunakan. Pastikan ia hidup semasa projek disemak.
