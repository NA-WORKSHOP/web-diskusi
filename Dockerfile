# Gunakan base image Node.js yang ringan
FROM node:20-alpine

# Set direktori kerja di dalam kontainer
WORKDIR /usr/src/app

# Salin package.json dan package-lock.json untuk memanfaatkan cache Docker
COPY package*.json ./

# Jalankan npm install untuk menginstal dependensi
RUN npm install

# Salin semua file proyek ke direktori kerja
COPY . .

# Beri tahu Docker bahwa aplikasi berjalan di port 3000
EXPOSE 3000

# Tentukan perintah untuk menjalankan aplikasi
CMD [ "node", "server.js" ]