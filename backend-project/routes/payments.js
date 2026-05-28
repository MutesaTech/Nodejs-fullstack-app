const express = require('express');
const router = express.Router();
const db = require('../db');
 
// GET ALL payments (with full bill details)
router.get('/', (req, res) => {
  db.query(
	`SELECT p.PaymentID, c.PlateNumber, c.DriverName,
        	pr.EntryTime, pr.ExitTime, pr.Duration,
	        p.AmountPaid, p.PaymentDate
 	FROM Payment p
 	JOIN ParkingRecord pr ON p.RecordID = pr.RecordID
 	JOIN Car c ON pr.PlateNumber = c.PlateNumber
 	ORDER BY p.PaymentDate DESC`,
	(err, results) => {
  	if (err) return res.status(500).json({ error: err.message });
  	res.json(results);
	}
  );
});
 
// GET ONE BILL/PAYMENT
router.get('/:paymentId', (req, res) => {
  db.query(
	`SELECT p.PaymentID, c.PlateNumber, c.DriverName, c.PhoneNumber,
        	ps.SlotNumber, pr.EntryTime, pr.ExitTime, pr.Duration,
        	p.AmountPaid, p.PaymentDate
 	FROM Payment p
 	JOIN ParkingRecord pr ON p.RecordID = pr.RecordID
 	JOIN Car c ON pr.PlateNumber = c.PlateNumber
 	JOIN ParkingSlot ps ON pr.SlotNumber = ps.SlotNumber
     WHERE p.PaymentID = ?`,
    [req.params.paymentId],
	(err, results) => {
  	if (err) return res.status(500).json({ error: err.message });
  	if (results.length === 0) return res.status(404).json({ error: 'Payment not found' });
  	res.json(results[0]);
	}
  );
});
 
// DAILY REPORT — all payments for today
router.get('/report/daily', (req, res) => {
  db.query(
	`SELECT c.PlateNumber, c.DriverName,
        	pr.EntryTime, pr.ExitTime, pr.Duration,
        	p.AmountPaid, p.PaymentDate
 	FROM Payment p
 	JOIN ParkingRecord pr ON p.RecordID = pr.RecordID
 	JOIN Car c ON pr.PlateNumber = c.PlateNumber
 	WHERE DATE(p.PaymentDate) = CURDATE()
 	ORDER BY p.PaymentDate DESC`,
	(err, results) => {
  	if (err) return res.status(500).json({ error: err.message });
  	res.json(results);
	}
  );
});
 
module.exports = router;
