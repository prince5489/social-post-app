const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

function authenticate(register) {
  return async (req, res, next) => {
    const { username, email, password } = req.body || {};
    if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        typeof password !== 'string' || !password.trim() || Buffer.byteLength(password) > 72) {
      return res.status(400).json({ message: 'Enter a valid email and password (maximum 72 bytes)' });
    }
    const address = email.trim().toLowerCase();
    try {
      let user;
      if (register) {
        if (typeof username !== 'string' || username.trim().length < 3 || username.trim().length > 32 || password.length < 6) {
          return res.status(400).json({ message: 'Use a 3–32 character username and at least 6 password characters' });
        }
        user = await User.create({ username: username.trim(), email: address, password: await bcrypt.hash(password, 10) });
      } else {
        user = await User.findOne({ email: address });
        if (!user || !(await user.comparePassword(password))) {
          return res.status(401).json({ message: 'Invalid email or password' });
        }
      }
      const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '1d' });
      res.status(register ? 201 : 200).json({ _id: user.id, username: user.username, email: address, token });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = { signup: authenticate(true), login: authenticate(false) };
