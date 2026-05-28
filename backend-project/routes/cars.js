const express = require('express');
const router = express.Router();
const db = require('../db');
 
// GET ALL cars
router.get('/', (req, res) => {
  db.query('SELECT * FROM Car', (err, results) => {
	if (err) return res.status(500).json({ error: err.message });
	res.json(results);
  });
});
 
// GET ONE CAR
router.get('/:plateNumber', (req, res) => {
  db.query(
	'SELECT * FROM Car WHERE PlateNumber = ?',
    [req.params.plateNumber],
	(err, results) => {
  	if (err) return res.status(500).json({ error: err.message });
  	if (results.length === 0) return res.status(404).json({ error: 'Car not found' });
      res.json(results[0]);
	}
  );
});
 
// ADD A CAR
router.post('/', (req, res) => {
  const { PlateNumber, DriverName, PhoneNumber } = req.body;
 
  if (!PlateNumber || !DriverName || !PhoneNumber) {
	return res.status(400).json({ error: 'All fields are required' });
  }
 
  db.query(
	'INSERT INTO Car (PlateNumber, DriverName, PhoneNumber) VALUES (?, ?, ?)',
	[PlateNumber, DriverName, PhoneNumber],
	(err, result) => {
  	if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ message: 'Car added successfully' });
	}
  );
});
 
// UPDATE A CAR
router.put('/:plateNumber', (req, res) => {
  const { DriverName, PhoneNumber } = req.body;
 
  db.query(
	'UPDATE Car SET DriverName = ?, PhoneNumber = ? WHERE PlateNumber = ?',
	[DriverName, PhoneNumber, req.params.plateNumber],
	(err, result) => {
  	if (err) return res.status(500).json({ error: err.message });
  	res.json({ message: 'Car updated successfully' });
	}
  );
});
 
// DELETE A CAR
router.delete('/:plateNumber', (req, res) => {
  db.query(
	'DELETE FROM Car WHERE PlateNumber = ?',
    [req.params.plateNumber],
	(err, result) => {
  	if (err) return res.status(500).json({ error: err.message });
  	res.json({ message: 'Car deleted successfully' });
	}
  );
});
 
module.exports = router;
