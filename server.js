const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const PORT = 3000;

// --- MIDDLEWARE ---
app.use(cors()); 
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));

// --- KONEKSI DATABASE ---
const db = mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: '0m@ktabolabalE', 
    database: 'db_laundry_015',
    port: 3308
});

db.connect(err => {
    if (err) {
        console.error('Database connection failed: ' + err.stack);
        return;
    }
    console.log('Connected to MySQL on port 3308');
});

// --- ROUTES ---

// 1. LOGIN
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    const query = 'SELECT * FROM users WHERE username = ? AND password = ?';
    db.query(query, [username, password], (err, results) => {
        if (err) return res.status(500).json({ status: 'error', message: err.message });
        if (results.length > 0) {
            res.json({
                status: 'success',
                data: { role: results[0].role, username: results[0].username }
            });
        } else {
            res.json({ status: 'error', message: 'Username atau password salah' });
        }
    });
});

// 2. PESANAN (STAFF MODULE)
app.get('/get_pesanan', (req, res) => {
    const query = `SELECT p.*, l.nama_layanan FROM pesanan p 
                   JOIN layanan l ON p.id_layanan = l.id_layanan 
                   ORDER BY p.id_pesanan DESC`;
    db.query(query, (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

app.post('/add_pesanan', (req, res) => {
    const { nama_pelanggan, id_layanan, berat, total_harga } = req.body;
    const query = 'INSERT INTO pesanan (nama_pelanggan, id_layanan, berat, total_harga, status, tanggal_masuk) VALUES (?, ?, ?, ?, "Proses", NOW())';
    db.query(query, [nama_pelanggan, id_layanan, berat, total_harga], (err, result) => {
        if (err) return res.json({ status: 'error', message: err.message });
        res.json({ status: 'success', message: 'Pesanan berhasil disimpan' });
    });
});

app.post('/update_status_pesanan', (req, res) => {
    const id_pesanan = parseInt(req.body.id_pesanan);
    const status = req.body.status;
    
    console.log("Menerima update status untuk ID:", id_pesanan);

    const query = "UPDATE pesanan SET status = ? WHERE id_pesanan = ?";
    db.query(query, [status, id_pesanan], (err, result) => {
        if (err) return res.status(500).json({ status: "error", message: err.message });
        res.json({ status: "success", message: "Update Berhasil" });
    });
});

app.delete('/delete_pesanan', (req, res) => {
    const id_pesanan = parseInt(req.body.id_pesanan);
    console.log(`Menerima permintaan hapus pesanan ID: ${id_pesanan}`);

    const query = "DELETE FROM pesanan WHERE id_pesanan = ?";
    db.query(query, [id_pesanan], (err, result) => {
        if (err) return res.status(500).json({ status: "error", message: err.message });
        res.json({ status: "success", message: "Data Berhasil Dihapus" });
    });
});

// 3. LAYANAN (ADMIN MODULE)
app.get('/get_layanan', (req, res) => {
    db.query('SELECT * FROM layanan', (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// A. TAMBAH LAYANAN
app.post('/add_layanan', (req, res) => {
    const { nama_layanan, harga, satuan } = req.body;
    const query = 'INSERT INTO layanan (nama_layanan, harga, satuan) VALUES (?, ?, ?)';
    db.query(query, [nama_layanan, harga, satuan], (err, result) => {
        if (err) return res.status(500).json({ status: "error", message: err.message });
        res.json({ status: "success", message: "Layanan berhasil ditambahkan" });
    });
});

// B. UPDATE LAYANAN
app.post('/update_layanan', (req, res) => {
    const { id_layanan, nama_layanan, harga, satuan } = req.body;
    const query = 'UPDATE layanan SET nama_layanan = ?, harga = ?, satuan = ? WHERE id_layanan = ?';
    db.query(query, [nama_layanan, harga, satuan, id_layanan], (err, result) => {
        if (err) return res.status(500).json({ status: "error", message: err.message });
        res.json({ status: "success", message: "Layanan berhasil diperbarui" });
    });
});

// C. DELETE LAYANAN
app.delete('/delete_layanan', (req, res) => {
    const id_layanan = parseInt(req.body.id_layanan);
    console.log(`Menerima permintaan hapus layanan ID: ${id_layanan}`);
    
    const query = 'DELETE FROM layanan WHERE id_layanan = ?';
    db.query(query, [id_layanan], (err, result) => {
        if (err) return res.status(500).json({ status: "error", message: err.message });
        res.json({ status: "success", message: "Layanan berhasil dihapus" });
    });
});

// --- RUN SERVER ---
app.listen(PORT, '0.0.0.0', () => {
    console.log(`-----------------------------------------`);
    console.log(`Server White Glove Laundry Berjalan!`);
    console.log(`Port: ${PORT}`);
    console.log(`Akses via HP gunakan IP Laptop Anda.`);
    console.log(`-----------------------------------------`);
});