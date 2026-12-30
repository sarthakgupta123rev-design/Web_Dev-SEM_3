import { Router } from 'express';
import { auth } from './auth.js';
import { User, Provider, Service, Booking, Review, Notification, Complaint } from './models.js';

export const api = Router();
const fail = (res, code, error) => res.status(code).json({ error });
const notify = (user, message) => Notification.create({ user, message });

api.get('/services', async (req, res) => res.json(await Service.find().sort('category')));
api.post('/services', auth('admin'), async (req, res) => res.status(201).json(await Service.create(req.body)));
api.delete('/services/:id', auth('admin'), async (req, res) => { await Service.findByIdAndDelete(req.params.id); res.json({ ok: true }); });

api.get('/providers', async (req, res) => {
  const { service, area } = req.query;
  const q = {};
  if (service) q.services = String(service);
  if (area) q.area = new RegExp(String(area).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const list = await Provider.find(q).populate('user', 'name blocked').populate('services').lean();
  const stats = await Review.aggregate([{ $group: { _id: '$provider', rating: { $avg: '$rating' }, count: { $sum: 1 } } }]);
  res.json(list.filter((p) => p.user && !p.user.blocked).map((p) => ({ ...p, ...stats.find((s) => String(s._id) === String(p._id)), _id: p._id })));
});
api.put('/providers/me', auth('provider'), async (req, res) => {
  const { area, skills, services, availability } = req.body;
  res.json(await Provider.findOneAndUpdate({ user: req.user._id }, { area, skills, services, availability }, { new: true, runValidators: true }));
});
api.get('/providers/me', auth('provider'), async (req, res) => res.json(await Provider.findOne({ user: req.user._id })));

api.post('/bookings', auth('customer'), async (req, res) => {
  const { provider, service, jobType, startDate, endDate, notes } = req.body;
  const p = await Provider.findById(provider);
  if (!p || !p.services.some((s) => String(s) === service)) return fail(res, 400, 'This provider does not offer that service');
  if (p.availability !== 'Available') return fail(res, 409, 'Provider is not taking new jobs');
  if (endDate && new Date(endDate) < new Date(startDate)) return fail(res, 400, 'End date is before start date');
  const booking = await Booking.create({ customer: req.user._id, provider, service, jobType, startDate, endDate, notes });
  await notify(p.user, `New booking request from ${req.user.name}`);
  res.status(201).json(booking);
});
api.get('/bookings', auth(), async (req, res) => {
  const { _id, role } = req.user;
  const q = role === 'admin' ? {} : role === 'customer' ? { customer: _id } : { provider: (await Provider.findOne({ user: _id }))?._id };
  const list = await Booking.find(q).sort('-createdAt').populate('service', 'title').populate('customer', 'name phone')
    .populate({ path: 'provider', populate: { path: 'user', select: 'name phone' } }).lean();
  const reviews = await Review.find({ booking: { $in: list.map((b) => b._id) } }).lean();
  res.json(list.map((b) => ({ ...b, review: reviews.find((r) => String(r.booking) === String(b._id)) })));
});
api.patch('/bookings/:id', auth('customer'), async (req, res) => {
  const { startDate, notes } = req.body;
  const b = await Booking.findOneAndUpdate({ _id: req.params.id, customer: req.user._id, status: 'Requested' }, { startDate, notes }, { new: true, runValidators: true });
  return b ? res.json(b) : fail(res, 409, 'Only pending requests can be edited');
});

const flow = {
  provider: { Requested: ['Accepted', 'Rejected'], Accepted: ['In Progress'], 'In Progress': ['Completed'] },
  customer: { Requested: ['Cancelled'], Accepted: ['Cancelled'] },
};
api.patch('/bookings/:id/status', auth('customer', 'provider'), async (req, res) => {
  const b = await Booking.findById(req.params.id).populate('provider');
  const owner = req.user.role === 'customer' ? b?.customer : b?.provider?.user;
  if (!b || String(owner) !== String(req.user._id)) return fail(res, 404, 'Booking not found');
  const { status, note } = req.body;
  if (status) {
    if (!flow[req.user.role][b.status]?.includes(status)) return fail(res, 409, `Cannot change ${b.status} to ${status}`);
    b.status = status;
  }
  if (note) b.updates.push({ text: note });
  await b.save();
  await notify(req.user.role === 'customer' ? b.provider.user : b.customer, `Booking update: ${status || note}`);
  res.json(b);
});

api.post('/reviews', auth('customer'), async (req, res) => {
  const b = await Booking.findOne({ _id: req.body.booking, customer: req.user._id, status: 'Completed' });
  if (!b) return fail(res, 409, 'Only your completed jobs can be reviewed');
  res.status(201).json(await Review.create({ booking: b._id, customer: req.user._id, provider: b.provider, rating: req.body.rating, comment: req.body.comment }));
});
api.get('/providers/:id/reviews', async (req, res) => res.json(await Review.find({ provider: req.params.id }).populate('customer', 'name')));

api.get('/notifications', auth(), async (req, res) => res.json(await Notification.find({ user: req.user._id }).sort('-createdAt').limit(10)));
api.post('/complaints', auth('customer', 'provider'), async (req, res) => res.status(201).json(await Complaint.create({ user: req.user._id, text: req.body.text })));
api.get('/admin/complaints', auth('admin'), async (req, res) => res.json(await Complaint.find().populate('user', 'name')));
api.patch('/admin/complaints/:id', auth('admin'), async (req, res) => res.json(await Complaint.findByIdAndUpdate(req.params.id, { resolved: true }, { new: true })));
api.get('/admin/users', auth('admin'), async (req, res) => res.json(await User.find()));
api.patch('/admin/users/:id', auth('admin'), async (req, res) => {
  if (String(req.user._id) === req.params.id) return fail(res, 409, 'You cannot block yourself');
  res.json(await User.findByIdAndUpdate(req.params.id, { blocked: !!req.body.blocked }, { new: true }));
});
