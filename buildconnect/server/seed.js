import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, Provider, Service } from './models.js';

await mongoose.connect(process.env.MONGO_URI);
await mongoose.connection.dropDatabase();
await Promise.all([User.init(), Provider.init()]);
const password = await bcrypt.hash('demo123', 10);
const [, , ravi, meena] = await User.create(['admin', 'customer', 'ravi', 'meena'].map((n, i) => (
  { name: n[0].toUpperCase() + n.slice(1), email: `${n}@demo.in`, password, role: ['admin', 'customer', 'provider', 'provider'][i] })));
const s = await Service.create([
  { category: 'Repairs', title: 'Plumbing repair', price: 400 }, { category: 'Cleaning', title: 'Home deep cleaning', price: 1500 },
  { category: 'Renovation', title: 'Room renovation', price: 25000 }, { category: 'Carpentry', title: 'Custom carpentry', price: 5000 }]);
await Provider.create([{ user: ravi._id, area: 'Rohini', skills: ['Plumbing', 'Cleaning'], services: [s[0]._id, s[1]._id] },
  { user: meena._id, area: 'Dwarka', skills: ['Carpentry', 'Renovation'], services: [s[2]._id, s[3]._id] }]);
console.log('Seeded. Password for all demo accounts: demo123');
await mongoose.disconnect();
