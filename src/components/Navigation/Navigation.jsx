import { NAVIGATION_ITEMS } from '../../data/navigation.js'

function Navigation() {
  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Primary navigation">
        <a href="#home" className="nav-brand">
          <span className="nav-brand-primary">Zaki Penaredondo</span>
          <span className="nav-brand-secondary">Front-End Developer</span>
        </a>

        <ul className="nav-links">
          {NAVIGATION_ITEMS.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`}>{item.label}</a>
            </li>
          ))}
        </ul>

        <a href="#contact" className="nav-cta-btn">
          Get in Touch{' '}
          <span className="nav-cta-arrow" aria-hidden="true">
            &rarr;
          </span>
        </a>
      </nav>
    </header>
  )
}

export default Navigation
