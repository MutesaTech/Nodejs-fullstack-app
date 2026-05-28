const express = require('express');
const router = express.Router();
const db = require('../db');
 
// GET ALL SLOTS
router.get('/', (req, res) => {
  db.query('SELECT * FROM ParkingSlot', (err, results) => {
	if (err) return res.status(500).json({ error: err.message });
	res.json(results);
  });
});
 
// ADD A SLOT
router.post('/', (req, res) => {
  const { SlotNumber, SlotStatus } = req.body;
 
  if (!SlotNumber) {
	return res.status(400).json({ error: 'SlotNumber is required' });
  }
 
  db.query(
	'INSERT INTO ParkingSlot (SlotNumber, SlotStatus) VALUES (?, ?)',
	[SlotNumber, SlotStatus || 'Available'],
	(err, result) => {
  	if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ message: 'Slot added successfully' });
	}
  );
});
 
// UPDATE A SLOT
router.put('/:slotNumber', (req, res) => {
  const { SlotStatus } = req.body;
 
  db.query(
	'UPDATE ParkingSlot SET SlotStatus = ? WHERE SlotNumber = ?',
	[SlotStatus, req.params.slotNumber],
	(err, result) => {
  	if (err) return res.status(500).json({ error: err.message });
  	res.json({ message: 'Slot updated successfully' });
	}
  );
});
 
// DELETE A SLOT
router.delete('/:slotNumber', (req, res) => {
  db.query(
	'DELETE FROM ParkingSlot WHERE SlotNumber = ?',
    [req.params.slotNumber],
	(err, result) => {
  	if (err) return res.status(500).json({ error: err.message });
  	res.json({ message: 'Slot deleted successfully' });
	}
  );
});
 
module.exports = router;
