import { useState } from 'react';
import { api, values } from './api.js';
import { Discover, Bookings, Profile, Admin } from './pages.jsx';

export default function App() {
  const [session, setSession] = useState(() => JSON.parse(localStorage.getItem('session') || 'null'));
  const [page, setPage] = useState('Services');
  const [msg, setMsg] = useState('');
  const run = async (fn, ok) => { try { await fn(); setMsg(ok || ''); return true; } catch (e) { setMsg(e.message); return false; } };
  const role = session?.user.role;
  const pages = ['Services', ...(role ? ['Bookings'] : ['Sign in']), ...(role === 'provider' ? ['My profile'] : []), ...(role === 'admin' ? ['Admin'] : [])];
  const signOut = () => { localStorage.removeItem('session'); setSession(null); setPage('Services'); };
  const submit = (e) => {
    const data = values(e), mode = e.nativeEvent.submitter.value;
    run(async () => {
      const s = await api('/auth/' + mode, 'POST', data);
      localStorage.setItem('session', JSON.stringify(s)); setSession(s); setPage('Services');
    });
  };
  return (
    <>
      <header><h1>BuildConnect</h1>
        <nav>{pages.map((p) => <button key={p} aria-current={p === page} onClick={() => { setPage(p); setMsg(''); }}>{p}</button>)}
          {role && <button onClick={signOut}>Sign out</button>}</nav></header>
      <main>
        {msg && <p role="status">{msg}</p>}
        {page === 'Services' && <Discover role={role} run={run} />}
        {page === 'Bookings' && <Bookings role={role} run={run} />}
        {page === 'My profile' && <Profile run={run} />}
        {page === 'Admin' && <Admin run={run} />}
        {page === 'Sign in' && (
          <form className="card" onSubmit={submit}>
            <h2>Sign in or register</h2>
            <input name="email" type="email" placeholder="Email" required />
            <input name="password" type="password" placeholder="Password" minLength="6" required />
            <button value="login">Sign in</button>
            <h3>New here? Also fill in</h3>
            <input name="name" placeholder="Full name" /><input name="phone" placeholder="Phone" />
            <select name="role"><option value="customer">I need a service</option><option value="provider">I provide services</option></select>
            <button value="register">Create account</button>
          </form>)}
      </main>
    </>
  );
}
