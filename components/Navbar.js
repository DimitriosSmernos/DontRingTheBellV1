import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Dumbbell, Menu, X, LogOut } from 'lucide-react';

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/login');
  };

  const closeMenu = () => setIsMobileMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link href="/" className="brand-link" onClick={closeMenu}>
          <span className="brand-mark"><Dumbbell size={18} /></span>
          <span>WorkoutPlan</span>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          onClick={() => setIsMobileMenuOpen((open) => !open)}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <div className={`nav-menu ${isMobileMenuOpen ? 'active' : ''}`}>
          <Link href="/" className="nav-link" onClick={closeMenu}>Home</Link>

          {!user && <Link href="/login" className="nav-link" onClick={closeMenu}>Login</Link>}

          {user && (
            <>
              <Link href="/dashboard" className="nav-link" onClick={closeMenu}>Dashboard</Link>
              {(user.role === 'full' || user.role === 'admin') && (
                <Link href="/programme" className="nav-link" onClick={closeMenu}>Programme</Link>
              )}

              {user.role === 'admin' && (
                <>
                  <Link href="/register" className="nav-link admin-link" onClick={closeMenu}>Register</Link>
                  <Link href="/admin" className="nav-link admin-link" onClick={closeMenu}>Admin</Link>
                  <Link href="/settime" className="nav-link admin-link" onClick={closeMenu}>Times</Link>
                  <Link href="/upload-programme" className="nav-link admin-link" onClick={closeMenu}>Upload</Link>
                  <Link href="/allreports" className="nav-link admin-link" onClick={closeMenu}>Reports</Link>
                </>
              )}

              <button onClick={handleLogout} className="logout-button">
                <LogOut size={16} /> Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
