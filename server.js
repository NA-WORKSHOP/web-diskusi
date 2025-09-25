const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Endpoint untuk mendapatkan data diskusi
app.get('/api/diskusi', (req, res) => {
  fs.readFile(DATA_FILE, 'utf8', (err, data) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Gagal membaca data.' });
    }
    try {
      const jsonData = JSON.parse(data);
      res.json(jsonData);
    } catch (e) {
      res.status(500).json({ error: 'Data tidak valid.' });
    }
  });
});

// Endpoint untuk menambahkan pendapat baru
app.post('/api/diskusi', (req, res) => {
  fs.readFile(DATA_FILE, 'utf8', (err, data) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Gagal membaca data.' });
    }
    
    let jsonData = [];
    try {
      jsonData = JSON.parse(data);
    } catch (e) {
      jsonData = [];
    }

    const { nama, pendapat } = req.body;
    if (!nama || !pendapat) {
      return res.status(400).json({ error: 'Nama dan pendapat harus diisi.' });
    }

    const newOpinion = { nama, pendapat, votes: { ya: 0, tidak: 0 } };
    jsonData.push(newOpinion);

    fs.writeFile(DATA_FILE, JSON.stringify(jsonData, null, 2), (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Gagal menyimpan data.' });
      }
      res.status(201).json(newOpinion);
    });
  });
});

// Endpoint untuk voting
app.post('/api/vote/:index', (req, res) => {
  const index = parseInt(req.params.index, 10);
  const { pilihan } = req.body;

  fs.readFile(DATA_FILE, 'utf8', (err, data) => {
    if (err) {
      return res.status(500).json({ error: 'Gagal membaca data.' });
    }
    let jsonData = JSON.parse(data);
    
    if (index >= 0 && index < jsonData.length) {
      if (jsonData[index].votes && jsonData[index].votes[pilihan] !== undefined) {
        jsonData[index].votes[pilihan]++;
      } else {
        jsonData[index].votes = { ya: 0, tidak: 0 };
        jsonData[index].votes[pilihan]++;
      }
      
      fs.writeFile(DATA_FILE, JSON.stringify(jsonData, null, 2), (err) => {
        if (err) return res.status(500).json({ error: 'Gagal menyimpan suara.' });
        res.json(jsonData[index].votes);
      });
    } else {
      res.status(404).json({ error: 'Indeks tidak ditemukan.' });
    }
  });
});

// Endpoint baru untuk menghapus diskusi
app.delete('/api/diskusi/:index', (req, res) => {
  const index = parseInt(req.params.index, 10);

  fs.readFile(DATA_FILE, 'utf8', (err, data) => {
    if (err) {
      return res.status(500).json({ error: 'Gagal membaca data.' });
    }
    let jsonData = JSON.parse(data);

    if (index >= 0 && index < jsonData.length) {
      // Hapus item dari array
      jsonData.splice(index, 1);
      
      fs.writeFile(DATA_FILE, JSON.stringify(jsonData, null, 2), (err) => {
        if (err) return res.status(500).json({ error: 'Gagal menghapus diskusi.' });
        res.status(200).json({ message: 'Diskusi berhasil dihapus.' });
      });
    } else {
      res.status(404).json({ error: 'Indeks tidak ditemukan.' });
    }
  });
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});