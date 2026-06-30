const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const path = require('path');

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
  }
});
const upload = multer({ storage: storage });

// --- Equipment Routes ---
router.get('/equipment', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM equipment ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/equipment', upload.fields([{ name: 'license_photo', maxCount: 1 }, { name: 'insurance_photo', maxCount: 1 }]), async (req, res) => {
  try {
    const { name, type, reg_number, license_expiry, insurance_expiry } = req.body;
    let license_photo_path = null;
    let insurance_photo_path = null;

    if (req.files && req.files['license_photo']) {
      license_photo_path = req.files['license_photo'][0].path;
    }
    if (req.files && req.files['insurance_photo']) {
      insurance_photo_path = req.files['insurance_photo'][0].path;
    }

    const query = `INSERT INTO equipment (name, type, reg_number, license_expiry, insurance_expiry, license_photo_path, insurance_photo_path) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const [result] = await db.query(query, [name, type, reg_number, license_expiry, insurance_expiry, license_photo_path, insurance_photo_path]);
    res.status(201).json({ id: result.insertId, message: 'Equipment added successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Project & Location Routes ---
router.get('/projects', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM projects ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/projects', async (req, res) => {
  try {
    const { name, description } = req.body;
    const [result] = await db.query('INSERT INTO projects (name, description) VALUES (?, ?)', [name, description]);
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/locations', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM locations');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/locations', async (req, res) => {
  try {
    const { project_id, name } = req.body;
    const [result] = await db.query('INSERT INTO locations (project_id, name) VALUES (?, ?)', [project_id, name]);
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Transfers Routes ---
router.get('/transfers', async (req, res) => {
  try {
    const query = `
      SELECT t.*, e.name as equipment_name, l1.name as from_location, l2.name as to_location 
      FROM transfers t
      LEFT JOIN equipment e ON t.equipment_id = e.id
      LEFT JOIN locations l1 ON t.from_location_id = l1.id
      LEFT JOIN locations l2 ON t.to_location_id = l2.id
      ORDER BY t.transfer_date DESC
    `;
    const [rows] = await db.query(query);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/transfers', async (req, res) => {
  try {
    const { equipment_id, from_location_id, to_location_id, transfer_date, notes } = req.body;
    const [result] = await db.query(
      'INSERT INTO transfers (equipment_id, from_location_id, to_location_id, transfer_date, notes) VALUES (?, ?, ?, ?, ?)',
      [equipment_id, from_location_id || null, to_location_id, transfer_date, notes]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Daily Logs Routes ---
router.get('/logs', async (req, res) => {
  try {
    const query = `
      SELECT l.*, e.name as equipment_name 
      FROM daily_logs l
      LEFT JOIN equipment e ON l.equipment_id = e.id
      ORDER BY l.log_date DESC
    `;
    const [rows] = await db.query(query);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/logs', async (req, res) => {
  try {
    const { equipment_id, log_date, start_meter, end_meter, fuel_added, notes } = req.body;
    const [result] = await db.query(
      'INSERT INTO daily_logs (equipment_id, log_date, start_meter, end_meter, fuel_added, notes) VALUES (?, ?, ?, ?, ?, ?)',
      [equipment_id, log_date, start_meter, end_meter, fuel_added, notes]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Breakdowns Routes ---
router.get('/breakdowns', async (req, res) => {
  try {
    const query = `
      SELECT b.*, e.name as equipment_name 
      FROM breakdowns b
      LEFT JOIN equipment e ON b.equipment_id = e.id
      ORDER BY b.reported_date DESC
    `;
    const [rows] = await db.query(query);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/breakdowns', async (req, res) => {
  try {
    const { equipment_id, description, reported_date } = req.body;
    const [result] = await db.query(
      'INSERT INTO breakdowns (equipment_id, description, reported_date) VALUES (?, ?, ?)',
      [equipment_id, description, reported_date]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/breakdowns/:id/resolve', async (req, res) => {
  try {
    const { resolved_date, resolution_notes } = req.body;
    await db.query(
      'UPDATE breakdowns SET is_resolved = TRUE, resolved_date = ?, resolution_notes = ? WHERE id = ?',
      [resolved_date, resolution_notes, req.params.id]
    );
    res.json({ message: 'Breakdown resolved' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
