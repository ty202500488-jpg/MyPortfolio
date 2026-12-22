import { useEffect, useState } from 'react'
import { ScrollTrigger } from './animations/gsapConfig.js'
import PageLoader from './components/Loader/PageLoader.jsx'
import Footer from './components/Footer/Footer.jsx'
import Navigation from './components/Navigation/Navigation.jsx'
import About from './sections/About/About.jsx'
import Contact from './sections/Contact/Contact.jsx'
import Home from './sections/Home/Home.jsx'
import Projects from './sections/Projects/Projects.jsx'
import Skills from './sections/Skills/Skills.jsx'

function App() {
  const [heroReady, setHeroReady] = useState(false)
  const [isMessageOpen, setIsMessageOpen] = useState(false)

  useEffect(() => {
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh())
    }
  }, [])

  return (
    <div className="portfolio-shell">
      <PageLoader
        onRevealStart={() => setHeroReady(true)}
        onComplete={() => ScrollTrigger.refresh()}
      />
      <Navigation onOpenContact={() => setIsMessageOpen(true)} />
      <main>
        <Home ready={heroReady} />
        <About />
        <Skills />
        <Projects />
        <Contact
          isModalOpen={isMessageOpen}
          onOpenModal={() => setIsMessageOpen(true)}
          onCloseModal={() => setIsMessageOpen(false)}
        />
      </main>
      <Footer onOpenContact={() => setIsMessageOpen(true)} />
    </div>
  )
}

export default App
