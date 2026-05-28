const express = require('express');
const router = express.Router();
const db = require('../db');
 
// GET ALL PARKING RECORDS
router.get('/', (req, res) => {
  db.query(
	`SELECT pr.RecordID, c.PlateNumber, c.DriverName,
        	ps.SlotNumber, pr.EntryTime, pr.ExitTime, pr.Duration
 	FROM ParkingRecord pr
 	JOIN Car c ON pr.PlateNumber = c.PlateNumber
 	JOIN ParkingSlot ps ON pr.SlotNumber = ps.SlotNumber
 	ORDER BY pr.EntryTime DESC`,
	(err, results) => {
  	if (err) return res.status(500).json({ error: err.message });
  	res.json(results);
	}
  );
});
 
// ADD A PARKING RECORD (car entry)
router.post('/', (req, res) => {
  const { PlateNumber, SlotNumber } = req.body;
  const entryTime = new Date();
 
  if (!PlateNumber || !SlotNumber) {
	return res.status(400).json({ error: 'PlateNumber and SlotNumber are required' });
  }
 
  db.query(
	'INSERT INTO ParkingRecord (EntryTime, PlateNumber, SlotNumber) VALUES (?, ?, ?)',
	[entryTime, PlateNumber, SlotNumber],
	(err, result) => {
  	if (err) return res.status(500).json({ error: err.message });
 
  	// Mark the slot as Occupied
  	db.query(
    	'UPDATE ParkingSlot SET SlotStatus = ? WHERE SlotNumber = ?',
    	['Occupied', SlotNumber]
  	);
 
      res.status(201).json({
    	message: 'Car entry recorded successfully',
    	RecordID: result.insertId
  	});
	}
  );
});
 
// RECORD CAR EXIT (calculate duration and amount)
router.put('/exit/:recordId', (req, res) => {
  const exitTime = new Date();
 
  db.query(
	'SELECT * FROM ParkingRecord WHERE RecordID = ?',
	[req.params.recordId],
	(err, results) => {
  	if (err) return res.status(500).json({ error: err.message });
  	if (results.length === 0) return res.status(404).json({ error: 'Record not found' });
 
  	const record = results[0];
  	const entryTime = new Date(record.EntryTime);
 
  	// Calculate duration in hours
  	const diffMilliseconds = exitTime - entryTime;
  	const diffHours = diffMilliseconds / (1000 * 60 * 60);
 
  	// Round up to nearest hour — minimum 1 hour
  	const duration = Math.max(1, Math.ceil(diffHours));
 
  	// Calculate amount: 500 Rwf per hour
  	const amountPaid = duration * 500;
 
  	// Update the ParkingRecord with exit time and duration
  	db.query(
    	'UPDATE ParkingRecord SET ExitTime = ?, Duration = ? WHERE RecordID = ?',
    	[exitTime, duration, req.params.recordId],
    	(err) => {
      	if (err) return res.status(500).json({ error: err.message });
 
      	// Insert payment record
      	db.query(
        	'INSERT INTO Payment (AmountPaid, PaymentDate, RecordID) VALUES (?, ?, ?)',
        	[amountPaid, exitTime, req.params.recordId],
        	(err, payResult) => {
          	if (err) return res.status(500).json({ error: err.message });
 
          	// Free up the parking slot
          	db.query(
            	'UPDATE ParkingSlot SET SlotStatus = ? WHERE SlotNumber = ?',
                ['Available', record.SlotNumber]
          	);
 
          	res.json({
            	message: 'Exit recorded and payment created',
            	Duration: duration,
                AmountPaid: amountPaid,
            	PaymentID: payResult.insertId
          	});
        	}
      	);
    	}
  	);
	}
  );
});
 
module.exports = router;
