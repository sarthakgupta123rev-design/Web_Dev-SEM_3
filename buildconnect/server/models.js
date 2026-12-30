import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = (r) => ({ type: Schema.Types.ObjectId, ref: r, required: true });
const make = (name, def) => model(name, new Schema(def, { timestamps: true }));
export const User = make('User', {
  name: { type: String, required: true }, email: { type: String, required: true, unique: true, lowercase: true },
  phone: String, password: { type: String, required: true, select: false },
  role: { type: String, enum: ['customer', 'provider', 'admin'], default: 'customer' }, blocked: { type: Boolean, default: false } });
export const Service = make('Service', { category: { type: String, required: true }, title: { type: String, required: true }, description: String, price: { type: Number, min: 0 } });
export const Provider = make('Provider', { user: { ...ref('User'), unique: true }, area: String, skills: [String],
  services: [{ type: Schema.Types.ObjectId, ref: 'Service' }], availability: { type: String, default: 'Available' } });
export const Booking = make('Booking', { customer: ref('User'), provider: ref('Provider'), service: ref('Service'),
  jobType: { type: String, enum: ['short', 'long'], default: 'short' }, startDate: { type: Date, required: true }, endDate: Date, notes: String,
  status: { type: String, enum: ['Requested', 'Accepted', 'Rejected', 'In Progress', 'Completed', 'Cancelled'], default: 'Requested' },
  updates: [{ text: String, at: { type: Date, default: Date.now } }] });
export const Review = make('Review', { booking: { ...ref('Booking'), unique: true }, customer: ref('User'), provider: ref('Provider'),
  rating: { type: Number, required: true, min: 1, max: 5 }, comment: String });
export const Notification = make('Notification', { user: ref('User'), message: String });
export const Complaint = make('Complaint', { user: ref('User'), text: { type: String, required: true }, resolved: { type: Boolean, default: false } });
