import express from 'express';
import mongoose from 'mongoose';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { authRoutes } from './auth.js';
import { api } from './routes.js';

if (!process.env.JWT_SECRET || !process.env.MONGO_URI) throw new Error('Set MONGO_URI and JWT_SECRET (see .env.example)');
const app = express();
app.use(express.json(), (req, res, next) => { req.body ??= {}; next(); });
app.use('/api/auth', authRoutes);
app.use('/api', api);
app.use('/api', (req, res) => res.status(404).json({ error: 'Route not found' }));
const dist = fileURLToPath(new URL('../client/dist', import.meta.url));
if (existsSync(dist)) app.use(express.static(dist));
app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ error: 'That record already exists (email or review)' });
  const bad = err.name === 'ValidationError' || err.name === 'CastError';
  if (!bad) console.error(err);
  res.status(bad ? 400 : err.status || 500).json({ error: bad ? err.message : 'Request failed' });
});
await mongoose.connect(process.env.MONGO_URI);
app.listen(process.env.PORT || 5000, () => console.log('BuildConnect running'));
