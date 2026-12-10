# RelayMail Template

Template kotak masuk email sementara. Pengunjung bisa membuat alamat acak, membaca pesan dari antarmuka, dan menguji jalur inbound dengan JSON. Kotak masuk kosong saat dibuat dan kedaluwarsa setelah satu jam. Template menggunakan memori dan menghapus keadaan ketika server dimulai ulang.

![Pesan yang dikirim lewat endpoint inbound lokal dan tampil di kotak masuk](docs/preview.webp)

## Menjalankan

1. Gunakan Node.js 20 atau lebih baru.
2. Salin .env.example ke .env. Untuk uji setempat, gunakan MAIL_DOMAIN=mail.example dan isi MAIL_INBOUND_TOKEN dengan nilai acak buatan Anda.
3. Jalankan node --env-file=.env server.mjs.
4. Buka http://127.0.0.1:8080 dan klik Buat alamat. Salin alamat yang muncul untuk langkah berikutnya.

## Mencoba penerimaan pesan

Jalankan permintaan ini dengan mengganti nilai contoh sesuai .env dan alamat yang baru dibuat:

    curl -X POST http://127.0.0.1:8080/api/inbound -H "Authorization: Bearer GANTI_TOKEN_ANDA" -H "Content-Type: application/json" -d '{"to":"GANTI_ALAMAT","from":"tester@example.test","subject":"Uji RelayMail","text":"Ini pesan demo."}'

Klik Muat pesan. Pengelola inbound memakai POST /api/inbound. Browser menggunakan POST /api/inboxes untuk membuat inbox dan GET /api/inboxes/{id} untuk membaca pesan. ID inbox adalah nilai privat terpisah dari alamat kirim.

## Menghubungkan email sungguhan

Gunakan domain Anda, pasang catatan MX sesuai penyedia inbound email, dan hubungkan webhook atau worker penyedia ke POST /api/inbound. Worker harus mengirim field to, from, subject, text dan header Authorization. Simpan token di konfigurasi server atau worker. Gunakan penyimpanan persisten yang mendukung kedaluwarsa dan tambahkan pembatasan permintaan bila membuka layanan ke internet.

## Hosting gratis

GitHub Pages dapat menampilkan index.html sebagai demo generator alamat .example. Untuk pembuatan inbox dan penerimaan pesan gunakan hosting yang menjalankan Node.js. Demo statis tidak mengirim atau menerima email.
