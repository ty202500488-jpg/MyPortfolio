import { NAVIGATION_ITEMS } from '../../data/navigation.js'
import { personalInfo } from '../../data/personalInfo.js'

const CURRENT_YEAR = new Date().getFullYear()

function Footer() {
  return (
    <footer className="site-footer">
      <p>
        &copy; {CURRENT_YEAR} {personalInfo.fullName || 'Personal Portfolio'}.
        All rights reserved.
      </p>

      <nav aria-label="Footer navigation">
        <ul className="footer-nav">
          {NAVIGATION_ITEMS.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`}>{item.label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </footer>
  )
}

export default Footer
