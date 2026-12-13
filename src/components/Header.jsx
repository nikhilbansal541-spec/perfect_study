import { useState } from 'react';

const NAV_ITEMS = [
  { page: 'home', label: 'Home' },
  { page: 'courses', label: 'Courses' },
  { page: 'why-us', label: 'Why Us' },
  { page: 'about', label: 'About' },
  { page: 'contact', label: 'Contact' },
];

export function Header({
  currentPage,
  onNavigate,
  theme,
  onToggleTheme,
  currentUser,
  onLogout,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNavClick = (page) => {
    setMenuOpen(false);
    onNavigate(page);
  };

  const firstName = currentUser?.name?.trim().split(' ')[0] || '';

  return (
    <header className="studyhub-header">
      <div className="navbar">
        <button
          type="button"
          className="logo"
          onClick={() => handleNavClick('home')}
        >
          Study<span>Hub</span>
        </button>

        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          &#9776;
        </button>

        <nav className="studyhub-nav" aria-label="Primary navigation">
          <ul className={menuOpen ? 'show' : ''}>
            {NAV_ITEMS.map((item) => (
              <li key={item.page}>
                <button
                  type="button"
                  className={currentPage === item.page ? 'active' : ''}
                  onClick={() => handleNavClick(item.page)}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="theme-toggle"
            aria-pressed={theme === 'dark'}
            onClick={onToggleTheme}
          >
            {theme === 'dark' ? '☀️ Light mode' : '🌙 Dark mode'}
          </button>

          {currentUser ? (
            <button
              type="button"
              className="btn btn-outline account-link"
              onClick={() => {
                setMenuOpen(false);
                onLogout();
              }}
            >
              Hi, {firstName} · Log Out
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-outline account-link"
              onClick={() => handleNavClick('login')}
            >
              Log In / Sign Up
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
