import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Provider } from './models.js';

export const auth = (...roles) => async (req, res, next) => {
  let id;
  try { id = jwt.verify((req.headers.authorization || '').slice(7), process.env.JWT_SECRET).id; }
  catch { return res.status(401).json({ error: 'Please sign in' }); }
  const user = await User.findById(id);
  if (!user || user.blocked) return res.status(401).json({ error: 'Account unavailable' });
  if (roles.length && !roles.includes(user.role)) return res.status(403).json({ error: 'Not allowed for your role' });
  req.user = user; next();
};
const session = (u) => ({ token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '1d' }), user: { id: u._id, name: u.name, role: u.role } });
export const authRoutes = Router()
  .post('/register', async (req, res) => {
    const { name, email, phone, password, role } = req.body;
    if (typeof password !== 'string' || password.length < 6) return res.status(400).json({ error: 'Password needs at least 6 characters' });
    const user = await User.create({ name, email, phone, password: await bcrypt.hash(password, 10), role: role === 'provider' ? 'provider' : 'customer' });
    if (user.role === 'provider') await Provider.create({ user: user._id });
    res.status(201).json(session(user));
  })
  .post('/login', async (req, res) => {
    const user = await User.findOne({ email: String(req.body.email).toLowerCase() }).select('+password');
    if (!user || user.blocked || !(await bcrypt.compare(String(req.body.password), user.password)))
      return res.status(401).json({ error: 'Incorrect email or password' });
    res.json(session(user));
  });
