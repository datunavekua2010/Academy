import { useState } from 'react';
import { Link } from '../router';
import { findNavItem } from './navItems';

const NAV_ITEMS = [
  { key: 'lessons', to: '/student/lessons', label: 'ჩემი გაკვეთილები', description: 'გაკვეთილები და თემები', tone: 'blue', icon: findNavItem('lessons')?.icon },
  { key: 'homework', to: '/student/homework', label: 'საშინაო დავალება', description: 'მასწავლებლის დავალებები', tone: 'teal', icon: <span aria-hidden="true">📋</span> },
  { key: 'practice', to: '/student/practice', label: 'ვარჯიში', description: 'პრაქტიკა და სავარჯიშოები', tone: 'yellow', icon: <span aria-hidden="true">✏️</span> },
  { key: 'achievements', to: '/student/achievements', label: 'მიღწევები', description: 'სამახსოვრო ნიშნები', tone: 'yellow', icon: findNavItem('achievements')?.icon },
  { key: 'streaks', to: '/student/streaks', label: 'სწავლის სერია', description: 'სასწავლო დღეები', tone: 'yellow', icon: findNavItem('streaks')?.icon },
];

export function AxiNav() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="nav-grid-toggle"
        aria-expanded={open}
        aria-controls="student-nav-tiles"
        onClick={() => setOpen((value) => !value)}
      >
        Axi-ს ნავიგაციის გახსნა
      </button>
      {open && (
        <nav id="student-nav-tiles" className="nav-grid" aria-label="მოსწავლის სექციები">
          <ul className="nav-tiles">
            {NAV_ITEMS.map((item) => (
              <li key={item.key}>
                <Link
                  to={item.to}
                  className={`nav-tile tone-${item.tone}`}
                  aria-label={`${item.label} — ${item.description}`}
                >
                  <span className="nav-tile-icon" aria-hidden="true">{item.icon}</span>
                  <span className="nav-tile-text">
                    <strong>{item.label}</strong>
                    <small>{item.description}</small>
                  </span>
                  <span className="nav-tile-go" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
