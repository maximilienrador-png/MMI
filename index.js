const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

let pool;
async function getPool() {
  if (!pool) {
    pool = mysql.createPool(process.env.DATABASE_URL);
  }
  return pool;
}

// Récupérer tous les utilisateurs (ou filtrer par région)
app.get('/api/users', async (req, res) => {
  const { region } = req.query;
  try {
    const db = await getPool();
    let query = 'SELECT * FROM users';
    const params = [];
    if (region) {
      query += ' WHERE region_id = ?';
      params.push(region);
    }
    const [rows] = await db.execute(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Créer un utilisateur
app.post('/api/users', async (req, res) => {
  const user = req.body;
  try {
    const db = await getPool();
    const [result] = await db.execute(
      `INSERT INTO users 
       (nom, prenom, email, tel, whatsapp, fonction, etablissement, zap, cisco, dren, region_id, role, statut, paiement, date_paiement, mode_paiement, password, photo, expiration)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [user.nom, user.prenom, user.email, user.tel, user.whatsapp, user.fonction,
       user.etablissement, user.zap, user.cisco, user.dren, user.region_id,
       user.role, user.statut, user.paiement, user.date_paiement, user.mode_paiement,
       user.password, user.photo, user.expiration]
    );
    user.id = result.insertId;
    res.status(201).json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Mettre à jour un utilisateur
app.put('/api/users/:id', async (req, res) => {
  const id = req.params.id;
  const updates = req.body;
  try {
    const db = await getPool();
    const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
    const values = [...Object.values(updates), id];
    await db.execute(`UPDATE users SET ${fields} WHERE id = ?`, values);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Supprimer un utilisateur
app.delete('/api/users/:id', async (req, res) => {
  const id = req.params.id;
  try {
    const db = await getPool();
    await db.execute('DELETE FROM users WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = app;