const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dataStore = require('../services/dataStore');
const { JWT_SECRET } = require('../middleware/auth');

function signToken(user) {
  return jwt.sign(
    { id: String(user._id), role: user.role, email: user.email },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await dataStore.findUserByEmail(email);
    if (!user || user.active === false) {
      return res.status(401).json({ message: 'Invalid credentials or inactive account.' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const { passwordHash, ...safeUser } = user;
    const token = signToken(safeUser);
    res.json({ token, user: safeUser });
  } catch (err) {
    res.status(500).json({ message: 'Login failed.', error: err.message });
  }
};

exports.registerViewer = async (req, res) => {
  try {
    const { name, email, password, district, department } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({
        message: 'Name, valid email, and password (minimum 6 characters) are required.',
      });
    }

    const existing = await dataStore.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await dataStore.createUser({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: 'Viewer',
      district: district || 'Bhopal',
      department: department || 'Public / Farmer Information Desk',
      active: true,
    });

    const token = signToken(created);
    res.status(201).json({ token, user: created });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed.', error: err.message });
  }
};

exports.me = async (req, res) => {
  res.json({ user: req.user });
};

exports.listUsers = async (req, res) => {
  const users = await dataStore.listUsers();
  res.json({ users });
};

exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role, district, department } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    const existing = await dataStore.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'Email already registered.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await dataStore.createUser({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: ['Administrator', 'Agricultural Officer', 'Viewer'].includes(role) ? role : 'Viewer',
      district: district || 'Bhopal',
      department: department || 'Department of Agriculture',
      active: true,
    });
    res.status(201).json({ user });
  } catch (err) {
    res.status(500).json({ message: 'Could not create user.', error: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { name, role, district, department, active, password } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (role !== undefined) updates.role = role;
    if (district !== undefined) updates.district = district;
    if (department !== undefined) updates.department = department;
    if (active !== undefined) updates.active = active;
    if (password && password.length >= 6) {
      updates.passwordHash = await bcrypt.hash(password, 10);
    }

    const updated = await dataStore.updateUser(req.params.id, updates);
    if (!updated) return res.status(404).json({ message: 'User not found.' });
    res.json({ user: updated });
  } catch (err) {
    res.status(500).json({ message: 'Could not update user.', error: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  if (String(req.user._id) === String(req.params.id)) {
    return res.status(400).json({ message: 'Cannot delete the currently logged-in administrator.' });
  }
  const deleted = await dataStore.deleteUser(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'User not found.' });
  res.json({ message: 'User removed successfully.' });
};
