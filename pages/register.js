import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState(''); 
  const [role, setRole] = useState('simple'); 
  const [user, setUser] = useState(null); // Track current user

  // 🔐 Restrict access to admin only
  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.role === 'admin') {
        setUser(parsed); // allow access
      } else {
        router.replace('/dashboard'); // redirect non-admins
      }
    } else {
      router.replace('/login'); // redirect if not logged in
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role, phone }), 
    });

    if (res.ok) {
      alert('Registered successfully! You can now log in.');
      router.push('/login');
    } else {
      const data = await res.json();
      alert(data.error || 'Registration failed');
    }
  };
  if (!user) return null; // prevent rendering until check is complete

  return (
    <>
      <Navbar />
      <div className="container">
        <h2>Register</h2>
        <form onSubmit={handleSubmit} className="form">
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <input
            name="phone"
            type="text"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required 
          />
          <select name="role" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="simple">Simple Subscription</option>
            <option value="full">Full Subscription</option>
            <option value="admin">Admin </option>
          </select>
          <button type="submit">Register</button>
        </form>
      </div>
    </>
  );
}
