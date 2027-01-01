# Panduan Deploy ke OCI VM (Oracle Linux 9)

VM: `mediconnect-vm`, user `opc`, IP `161.118.214.232`
URL: `https://161-118-214-232.sslip.io`

## 1. Sambung SSH

```bash
ssh -i <path-to-private-key> opc@161.118.214.232
```

## 2. Buka firewall
Port 22, 80 dan 443 sudah dibuka di OCI. Dalam server:

```bash
sudo systemctl enable --now firewalld
sudo firewall-cmd --permanent --add-service=ssh --add-service=http --add-service=https
sudo firewall-cmd --reload
```

Jangan buka port 3000.

## 3. Pasang perisian

```bash
curl -fsSL https://rpm.nodesource.com/setup_24.x | sudo bash -
sudo dnf install -y nodejs git nginx
```

## 4. Ambil code dan set environment

```bash
git clone <repo-url> mediconnect-portal
cd mediconnect-portal
npm ci --omit=dev
cp .env.example .env   # fill in real values
chmod 600 .env
```

Database guna TLS tanpa wallet (node-oracledb Thin mode). IP VM sudah dibenarkan.

## 5. Service dan Nginx

Dalam `.env` server: `APP_URL=https://161-118-214-232.sslip.io` dan `AI_MODE=oci`.

```bash
sudo cp deploy/mediconnect.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now mediconnect
sudo cp deploy/nginx.conf /etc/nginx/conf.d/mediconnect.conf
sudo nginx -t && sudo systemctl enable --now nginx
```

Semak log: `journalctl -u mediconnect -f`

## 6. SELinux
Benarkan Nginx berhubung dengan Node.js:

```bash
sudo setsebool -P httpd_can_network_connect 1
```

## 7. HTTPS

```bash
sudo dnf install -y oracle-epel-release-el9
sudo dnf install -y certbot python3-certbot-nginx
sudo certbot --nginx -d 161-118-214-232.sslip.io --redirect
```

Jika kena had Let's Encrypt, bincang dahulu sebelum tukar domain kerana URL baru perlu didaftarkan di OCI.
