import { Link } from '../router';
import { STUDENT_NAV } from './navItems';

/**
 * Student navigation: the dashboard's "navigation" view.
 *
 * A flat tile grid of the five destination sections. Every tile is a real
 * link, so it works without JavaScript state, keyboard traps or a menu to
 * open; the dashboard owns nothing but where to place it.
 */
const NAV_ITEMS = STUDENT_NAV.filter((item) => item.key !== 'profile' && item.key !== 'progress');

export function AxiNav() {
  return (
    <nav className="nav-grid" aria-label="მოსწავლის სექციები">
      <div className="nav-grid-head">
        <h2>სად გავაგრძელოთ?</h2>
        <p>აირჩიე სექცია — ყველა ერთი სასწავლო გეგმიდან იწყება.</p>
      </div>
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
  );
}
