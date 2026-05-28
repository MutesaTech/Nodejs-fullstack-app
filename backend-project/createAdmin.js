const bcrypt = require('bcryptjs');
const db = require('./db');
 
const username = 'admin';
const plainPassword = 'Admin@1234';
 
bcrypt.hash(plainPassword, 10, (err, hashedPassword) => {
  if (err) {
	console.error('Error hashing password:', err);
	process.exit(1);
  }
 
  db.query(
	'INSERT INTO Users (Username, Password) VALUES (?, ?)',
	[username, hashedPassword],
	(err, result) => {
  	if (err) {
        console.error('Error creating admin user:', err.message);
  	} else {
    	console.log('Admin user created successfully!');
        console.log('Username: admin');
        console.log('Password: Admin@1234');
  	}
  	process.exit(0);
	}
  );
});
Now run this script ONE TIME to create the admin user. In your terminal type:
Bash:
node createAdmin.js
You should see: "Admin user created successfully!"
Step 3.8 — Create routes/auth.js (login and logout)
Open routes/auth.js and type:
Javascript:
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db');
 
// login
router.post('/login', (req, res) => {
  const { username, password } = req.body;
 
  if (!username || !password) {
	return res.status(400).json({ error: 'Username and password are required' });
  }
 
  db.query(
	'SELECT * FROM Users WHERE Username = ?',
	[username],
	async (err, results) => {
  	if (err) return res.status(500).json({ error: 'Server error' });
 
  	if (results.length === 0) {
    	return res.status(401).json({ error: 'Invalid username or password' });
  	}
 
  	const user = results[0];
  	const passwordMatch = await bcrypt.compare(password, user.Password);
 
  	if (!passwordMatch) {
    	return res.status(401).json({ error: 'Invalid username or password' });
  	}
 
  	req.session.user = { id: user.UserID, username: user.Username };
  	res.json({ message: 'login successful', username: user.Username });
	}
  );
});
 
// LOGOUT
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
	if (err) return res.status(500).json({ error: 'Logout failed' });
	res.json({ message: 'Logged out successfully' });
  });
});
 
// CHECK IF LOGGED IN
router.get('/check', (req, res) => {
  if (req.session.user) {
	res.json({ loggedIn: true, username: req.session.user.username });
  } else {
	res.json({ loggedIn: false });
  }
});
 
module.exports = router;
