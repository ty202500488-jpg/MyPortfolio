import { NAVIGATION_ITEMS } from '../../data/navigation.js'

function Navigation({ onOpenContact }) {
  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Primary navigation">
        <ul className="nav-links">
          {NAVIGATION_ITEMS.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`}>{item.label}</a>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="nav-cta-btn"
          onClick={onOpenContact}
        >
          Get in Touch{' '}
          <span className="nav-cta-arrow" aria-hidden="true">
            &rarr;
          </span>
        </button>
      </nav>
    </header>
  )
}

export default Navigation
