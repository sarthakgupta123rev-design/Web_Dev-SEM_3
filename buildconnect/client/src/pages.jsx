import { useEffect, useState } from 'react';
import { api, values } from './api.js';

function useData(path, run) {
  const [data, setData] = useState();
  const load = () => run(async () => setData(await api(path)));
  useEffect(() => { api(path).then(setData).catch((e) => run(() => { throw e; })); }, [path]);
  return [data, load];
}

export function Discover({ role, run }) {
  const [filter, setFilter] = useState({ service: '', area: '' });
  const [services] = useData('/services', run);
  const [providers] = useData('/providers?' + new URLSearchParams(filter), run);
  const book = (e, provider) => {
    const data = values(e);
    run(() => api('/bookings', 'POST', { ...data, provider }), 'Booking requested').then((ok) => ok && e.target.reset());
  };
  return (<>
    <h2>Find local help, for a day or a whole project</h2>
    <div className="filters">
      <select aria-label="Service" onChange={(e) => setFilter({ ...filter, service: e.target.value })}>
        <option value="">All services</option>{services?.map((s) => <option key={s._id} value={s._id}>{s.title}</option>)}</select>
      <input aria-label="Area" placeholder="Your area, e.g. Rohini" onChange={(e) => setFilter({ ...filter, area: e.target.value })} />
    </div>
    {providers?.length === 0 && <p>No providers match. Clear a filter to see more.</p>}
    {providers?.map((p) => (
      <article className="card" key={p._id}>
        <h3>{p.user.name}</h3>
        <p>{p.area || 'Area not set'}. {p.availability}. {p.count ? `Rated ${p.rating.toFixed(1)}/5 (${p.count})` : 'No reviews yet'}</p>
        <p>{p.services.map((s) => `${s.title} (from ₹${s.price})`).join(', ')}</p>
        {role === 'customer' && p.services.length > 0 && (
          <details><summary>Book {p.user.name}</summary>
            <form onSubmit={(e) => book(e, p._id)}>
              <select name="service">{p.services.map((s) => <option key={s._id} value={s._id}>{s.title}</option>)}</select>
              <select name="jobType"><option value="short">Short-term job</option><option value="long">Long-term work</option></select>
              <label>Start date<input type="date" name="startDate" required /></label>
              <label>End date (optional)<input type="date" name="endDate" /></label>
              <textarea name="notes" placeholder="Describe the work" />
              <button>Request booking</button>
            </form></details>)}
      </article>))}
  </>);
}

const next = {
  provider: { Requested: ['Accepted', 'Rejected'], Accepted: ['In Progress'], 'In Progress': ['Completed'] },
  customer: { Requested: ['Cancelled'], Accepted: ['Cancelled'] },
};
export function Bookings({ role, run }) {
  const [list, load] = useData('/bookings', run);
  const [notes] = useData('/notifications', run);
  const act = async (path, method, body) => (await run(() => api(path, method, body), 'Saved')) && load();
  return (<>
    <h2>Bookings</h2>
    {notes?.length > 0 && <details><summary>Notifications ({notes.length})</summary>{notes.map((n) => <p key={n._id}>{n.message}</p>)}</details>}
    {list?.length === 0 && <p>No bookings yet. Start from the Services page.</p>}
    {list?.map((b) => (
      <article className="card" key={b._id}>
        <h3>{b.service?.title || 'Removed service'} <mark>{b.status}</mark></h3>
        <p>{b.customer?.name} with {b.provider?.user?.name}, {new Date(b.startDate).toLocaleDateString()} ({b.jobType}-term)</p>
        <p>{b.notes}</p>
        {b.updates.map((u) => <p key={u._id}>Progress: {u.text}</p>)}
        {next[role]?.[b.status]?.map((s) => <button key={s} onClick={() => act(`/bookings/${b._id}/status`, 'PATCH', { status: s })}>Mark {s}</button>)}
        {role === 'customer' && b.status === 'Requested' && (
          <form onSubmit={(e) => act(`/bookings/${b._id}`, 'PATCH', values(e))}>
            <input type="date" name="startDate" defaultValue={b.startDate.slice(0, 10)} required /><input name="notes" defaultValue={b.notes} /><button>Save changes</button></form>)}
        {role === 'provider' && b.status === 'In Progress' && (
          <form onSubmit={(e) => act(`/bookings/${b._id}/status`, 'PATCH', values(e))}><input name="note" placeholder="Progress update" required /><button>Post update</button></form>)}
        {b.review && <p>Review: {b.review.rating}/5. {b.review.comment}</p>}
        {role === 'customer' && b.status === 'Completed' && !b.review && (
          <form onSubmit={(e) => act('/reviews', 'POST', { ...values(e), booking: b._id })}>
            <input type="number" name="rating" min="1" max="5" placeholder="Rating 1–5" required /><input name="comment" placeholder="Feedback" /><button>Submit review</button></form>)}
      </article>))}
    {role !== 'admin' && <form className="card" onSubmit={(e) => { act('/complaints', 'POST', values(e)); e.target.reset(); }}>
      <input name="text" placeholder="Describe a problem for the admin" required /><button>Send complaint</button></form>}
  </>);
}

export function Profile({ run }) {
  const [me] = useData('/providers/me', run);
  const [services] = useData('/services', run);
  if (!me || !services) return <p>Loading…</p>;
  const save = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    run(() => api('/providers/me', 'PUT', { area: f.get('area'), availability: f.get('availability'),
      skills: f.get('skills').split(',').map((s) => s.trim()).filter(Boolean), services: f.getAll('services') }), 'Profile saved');
  };
  return (<form className="card" onSubmit={save}>
    <h2>My profile</h2>
    <label>Area<input name="area" defaultValue={me.area} required /></label>
    <label>Skills, comma separated<input name="skills" defaultValue={me.skills.join(', ')} /></label>
    <label>Availability<select name="availability" defaultValue={me.availability}><option>Available</option><option>Busy</option></select></label>
    {services.map((s) => <label className="check" key={s._id}><input type="checkbox" name="services" value={s._id} defaultChecked={me.services.includes(s._id)} />{s.title}</label>)}
    <button>Save profile</button>
  </form>);
}

export function Admin({ run }) {
  const [users, loadUsers] = useData('/admin/users', run);
  const [services, loadServices] = useData('/services', run);
  const [complaints, loadComplaints] = useData('/admin/complaints', run);
  const act = async (load, ...args) => (await run(() => api(...args), 'Saved')) && load();
  return (<>
    <h2>Users</h2>
    {users?.map((u) => <p className="row" key={u._id}>{u.name} ({u.role})
      <button onClick={() => act(loadUsers, `/admin/users/${u._id}`, 'PATCH', { blocked: !u.blocked })}>{u.blocked ? 'Unblock' : 'Block'}</button></p>)}
    <h2>Services and categories</h2>
    {services?.map((s) => <p className="row" key={s._id}>{s.category}: {s.title}
      <button onClick={() => act(loadServices, `/services/${s._id}`, 'DELETE')}>Remove</button></p>)}
    <form className="card" onSubmit={(e) => { act(loadServices, '/services', 'POST', values(e)); e.target.reset(); }}>
      <input name="category" placeholder="Category" required /><input name="title" placeholder="Title" required />
      <input name="price" type="number" min="0" placeholder="Price" required /><button>Add service</button></form>
    <h2>Complaints</h2>
    {complaints?.map((c) => <p className="row" key={c._id}>{c.user?.name}: {c.text}
      {c.resolved ? ' (resolved)' : <button onClick={() => act(loadComplaints, `/admin/complaints/${c._id}`, 'PATCH')}>Resolve</button>}</p>)}
  </>);
}
