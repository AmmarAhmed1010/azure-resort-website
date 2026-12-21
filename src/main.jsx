import AuthGate, { useResortAuth } from './AuthGate.jsx'
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import 'lenis/dist/lenis.css'
import './styles.css'

gsap.registerPlugin(ScrollTrigger)

function useSmoothScroll() {
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let cleanup = () => {}

    function setup() {
      cleanup()
      if (preference.matches) {
        cleanup = () => {}
        return
      }

      const lenis = new Lenis({
        autoRaf: false,
        duration: 1.25,
        easing: t => 1 - Math.pow(1 - t, 3),
        smoothWheel: true,
        syncTouch: false,
      })
      const tick = time => lenis.raf(time * 1000)
      const update = () => ScrollTrigger.update()
      const navigate = event => {
        const link = event.target.closest?.('a[href^="#"]')
        if (!link || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        const hash = link.getAttribute('href')
        const target = document.getElementById(hash.slice(1))
        if (!target) return
        event.preventDefault()
        if (window.location.hash !== hash) window.history.pushState(null, '', hash)
        lenis.scrollTo(target)
      }
      const restore = () => {
        const target = document.getElementById(window.location.hash.slice(1))
        if (target) lenis.scrollTo(target, { immediate: true })
      }

      lenis.on('scroll', update)
      gsap.ticker.add(tick)
      document.addEventListener('click', navigate)
      window.addEventListener('popstate', restore)
      cleanup = () => {
        document.removeEventListener('click', navigate)
        window.removeEventListener('popstate', restore)
        gsap.ticker.remove(tick)
        lenis.destroy()
      }
    }

    setup()
    preference.addEventListener('change', setup)
    return () => {
      preference.removeEventListener('change', setup)
      cleanup()
    }
  }, [])
}

const stays = [
  { name: 'Ocean Villa', image: 'ocean-villa', alt: 'Sunlit bedroom opening onto a private terrace', detail: 'An intimate hideaway with an open-air terrace and uninterrupted views of the water.', specs: '2 guests · 1 bedroom · Ocean view' },
  { name: 'Beach Residence', image: 'beach-residence', alt: 'Timber residence with a pool and open-air terrace', detail: 'Timber decks, a private pool and direct access to the shore make room for slow days together.', specs: '4 guests · 2 bedrooms · Beach access' },
  { name: 'Horizon Suite', image: 'horizon-suite', alt: 'Contemporary white villa with a reflecting pool', detail: 'Clean architectural lines frame a generous pool terrace and light-filled living spaces.', specs: '6 guests · 3 bedrooms · Private pool' },
]
const experiences = [
  { name: 'Azure Spa', image: 'spa', alt: 'An open-air spa treatment pavilion overlooking the ocean', detail: 'Restorative rituals inspired by the sea, with botanical oils and quiet treatment rooms.' },
  { name: 'Coastal Dining', image: 'dining', alt: 'A beautifully set table with freshly prepared cuisine', detail: 'Seasonal plates, fresh seafood and long dinners beneath the evening sky.' },
  { name: 'Into the Ocean', image: 'ocean', alt: 'A turquoise wave rolling toward the shore', detail: 'Explore the water with guided snorkeling and leisurely trips along the coast.' },
]
const gallery = [
  { image: 'villa-hero', title: 'The oceanfront villa', alt: 'A thatched villa beside an infinity pool and the open ocean' },
  { image: 'coast-hero', title: 'The oceanfront pool', alt: 'An infinity pool overlooking the blue ocean' },
  { image: 'ocean-villa', title: 'Inside the Ocean Villa', alt: 'A warm sunlit villa bedroom' },
  { image: 'lagoon', title: 'The turquoise lagoon', alt: 'An aerial view of villas over a turquoise lagoon' },
  { image: 'afterglow', title: 'Evening by the pool', alt: 'A resort pool reflecting warmly lit architecture at dusk' },
  { image: 'interior', title: 'Spaces to unwind', alt: 'A light-filled contemporary living space' },
]
const links = [
  ['The Resort', 'resort'], ['Accommodations', 'stays'], ['Experiences', 'experiences'], ['Gallery', 'gallery'],
]
const photo = name => '/images/' + name + '.webp'
function Mark() {
  return <svg className="brand-mark" viewBox="0 0 52 52" fill="none" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M5 32h42M13 28a13 13 0 0 1 26 0M7 38c7-4 12-4 19 0s12 4 19 0M12 44c5-3 9-3 14 0s9 3 14 0M26 5v5M9 13l4 4M43 13l-4 4" />
    </g>
  </svg>
}
function Brand() {
  return <a className="brand" href="#home" aria-label="Azure Resort, back to top">
    <Mark /><span className="brand-type">AZURE<span>RESORT</span></span>
  </a>
}
function Arrow({ direction = 'right' }) {
  return <svg className={'arrow arrow-' + direction} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}
function Header() {
  const [open, setOpen] = useState(false)
  const { signOut, busy } = useResortAuth()
  const [authError, setAuthError] = useState('')
  useEffect(() => {
    const close = e => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])
  return <>
  <header className="site-header">
    <div className="header-inner">
      <Brand />
      <div className="header-actions">
        <span className="header-location">Maldives · Indian Ocean</span>
        <button className="account-trigger" type="button" disabled={busy} onClick={async () => {
          setAuthError('')
          try { await signOut() } catch { setAuthError('Could not sign out. Please try again.') }
        }}>
          Sign out
        </button>
        <button className="menu-toggle" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'} <span className={open ? 'menu-icon is-open' : 'menu-icon'}><i /><i /></span>
        </button>
      </div>
    </div>
    {authError && <p className="header-auth-error" role="alert">{authError}</p>}
    <nav className="desktop-nav header-navigation" aria-label="Main navigation">
      {links.map(([label, id]) => <a key={id} href={'#' + id}>{label}</a>)}
    </nav>
    {open && <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile navigation">
      {links.map(([label, id]) => <a key={id} href={'#' + id} onClick={() => setOpen(false)}>{label}<Arrow /></a>)}
    </nav>}
  </header>
  <nav className="mobile-quick-nav" aria-label="Quick navigation">
    {links.map(([label, id], index) => <a key={id} href={'#' + id} onClick={() => setOpen(false)}>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {[
          <path key="resort" d="M3 12 12 4l9 8M5 11v9h14v-9M9 20v-6h6v6" />,
          <path key="stays" d="M3 17V8m0 6h18v6m-18-3h18M6 14v-4h5a3 3 0 0 1 3 3v1m0-4h4a3 3 0 0 1 3 3v1" />,
          <path key="experiences" d="M3 16c3-3 6-3 9 0s6 3 9 0M3 20c3-3 6-3 9 0s6 3 9 0M7 11a5 5 0 0 1 10 0" />,
          <path key="gallery" d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M16 9h.01" />,
        ][index]}
      </svg>
      <span>{['Resort', 'Stays', 'Experiences', 'Gallery'][index]}</span>
    </a>)}
  </nav>
  </>
}
function Hero() {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.to('.hero-image', {
        y: 110,
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: 1.2 },
      })
      gsap.from('.hero-content > div > *', {
        y: 14, opacity: 0.65, duration: 0.85, stagger: 0.07, ease: 'power2.out',
      })
    }, ref)
    return () => media.revert()
  }, [])
  return <section className="hero" id="home" ref={ref}>
    <div className="hero-image">
      <img src={photo('villa-hero')} alt="An oceanfront thatched villa and infinity pool in the warm afternoon light" fetchPriority="high" />
    </div>
    <div className="hero-shade" />
    <div className="hero-content wrap">
      <div>
        <p className="hero-kicker"><span /> A private coastal sanctuary</p>
        <h1>Escape to Somewhere<br />Extraordinary</h1>
        <p className="hero-description">An oceanfront retreat where time slows and the horizon opens up.</p>
        <a className="hero-button" href="#resort">Discover the resort <Arrow /></a>
      </div>
    </div>
    <div className="hero-bottom wrap">
      <a href="#resort" className="scroll-cue"><span className="scroll-line" /> Scroll to explore</a>
      <span className="hero-location">Maldives <span /> Indian Ocean</span>
    </div>
  </section>
}
function Reveal({ children, className = '' }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(ref.current, { y: 14, opacity: 0.7 }, {
        y: 0, opacity: 1, duration: 0.8, ease: 'power2.out',
        scrollTrigger: { trigger: ref.current, start: 'top 94%', once: true },
      })
    })
    return () => media.revert()
  }, [])
  return <div ref={ref} className={className}>{children}</div>
}
function Intro() {
  return <section id="resort" className="intro section-pad">
    <div className="wrap intro-grid">
      <Reveal className="intro-copy">
        <p className="eyebrow">The resort</p>
        <h2>Where the ocean<br className="desktop-break" /> sets the pace.</h2>
        <p>Welcome to Azure Resort, a secluded sanctuary shaped by the rhythm of the sea. Discover tranquil spaces, thoughtful hospitality and a coastline made for wandering.</p>
        <a className="text-link" href="#stays">Explore our residences <Arrow /></a>
      </Reveal>
      <Reveal className="intro-photo">
        <img src={photo('pavilion')} alt="An open-air teak pavilion looking across the turquoise ocean" loading="lazy" />
        <span className="photo-caption">The open-air pavilion</span>
      </Reveal>
    </div>
  </section>
}
function Stays() {
  const [active, setActive] = useState(0)
  const reduced = useReducedMotion()
  const stay = stays[active]
  const step = n => setActive(i => (i + n + stays.length) % stays.length)
  return <section id="stays" className="stays section-pad">
    <div className="wrap">
      <Reveal className="section-heading">
        <div><p className="eyebrow">Accommodations</p><h2>Residences by the sea.</h2></div>
        <p>Private spaces, natural textures and views that stay with you.</p>
      </Reveal>
      <div className="residence-choices" role="group" aria-label="Choose a residence">
        {stays.map((item, index) => <button key={item.name} type="button" aria-pressed={active === index} onClick={() => setActive(index)}>
          <span>{String(index + 1).padStart(2, '0')}</span>{item.name}
        </button>)}
      </div>
      <div className="stay-layout">
        <div className="stay-image image-stage">
          <AnimatePresence mode="wait" initial={false}>
            <motion.img key={stay.image} src={photo(stay.image)} alt={stay.alt} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.22 }} loading="lazy" />
          </AnimatePresence>
        </div>
        <div className="stay-info" aria-live="polite">
          <span className="index-label">{String(active + 1).padStart(2, '0')} / {String(stays.length).padStart(2, '0')}</span>
          <h3>{stay.name}</h3><p>{stay.detail}</p><p className="specs">{stay.specs}</p>
          <div className="controls">
            <button onClick={() => step(-1)} aria-label="Previous residence"><Arrow direction="left" /></button>
            <button onClick={() => step(1)} aria-label="Next residence"><Arrow /></button>
          </div>
        </div>
      </div>
    </div>
  </section>
}
function Experiences() {
  return <section id="experiences" className="experiences section-pad">
    <div className="wrap">
      <Reveal className="experience-heading"><p className="eyebrow">Experiences</p><h2>Days, beautifully spent.</h2></Reveal>
      <div className="experience-grid">
        {experiences.map(item => <Reveal className="experience-item" key={item.name}>
          <div className="experience-image"><img src={photo(item.image)} alt={item.alt} loading="lazy" /></div>
          <h3>{item.name}</h3><p>{item.detail}</p>
        </Reveal>)}
      </div>
    </div>
  </section>
}
function Gallery() {
  const [active, setActive] = useState(0)
  const reduced = useReducedMotion()
  const step = n => setActive(i => (i + n + gallery.length) % gallery.length)
  const item = gallery[active]
  function onKeyDown(e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      step(e.key === 'ArrowRight' ? 1 : -1)
    }
  }
  return <section id="gallery" className="gallery section-pad">
    <div className="wrap">
      <Reveal className="section-heading">
        <div><p className="eyebrow">Gallery</p><h2>Postcards from Azure.</h2></div>
      </Reveal>
      <div className="gallery-view" role="region" aria-label="Resort photo gallery" onKeyDown={onKeyDown}>
        <div className="gallery-image image-stage">
          <AnimatePresence mode="wait" initial={false}>
            <motion.img key={item.image} src={photo(item.image)} alt={item.alt} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.2 }} loading="lazy" />
          </AnimatePresence>
        </div>
        <div className="gallery-bar">
          <div aria-live="polite"><span className="index-label">{String(active + 1).padStart(2, '0')} / {String(gallery.length).padStart(2, '0')}</span><h3>{item.title}</h3></div>
          <div className="controls">
            <button onClick={() => step(-1)} aria-label="Previous gallery image"><Arrow direction="left" /></button>
            <button onClick={() => step(1)} aria-label="Next gallery image"><Arrow /></button>
          </div>
        </div>
        <div className="gallery-thumbs" aria-label="Choose a gallery image">
          {gallery.map((g, i) => <button key={g.image} aria-label={'Show ' + g.title} aria-pressed={active === i} onClick={() => setActive(i)}>
            <img src={photo(g.image)} alt="" loading="lazy" />
          </button>)}
        </div>
      </div>
    </div>
  </section>
}
function Closing() {
  return <section className="closing">
      <img src={photo('shore')} alt="" loading="lazy" />
      <div className="closing-shade" />
      <Reveal className="closing-content wrap"><p className="eyebrow">Azure Resort</p><h2>Let the coast call you back.</h2>
        <a className="hero-button" href="#stays">Explore stays <Arrow /></a>
      </Reveal>
  </section>
}
function Footer() {
  return <footer className="footer">
    <div className="wrap footer-resort">
      <div className="footer-emblem"><Mark /></div>
      <a className="footer-title" href="#home" aria-label="Azure Resort, back to top">Azure Resort</a>
      <p className="footer-location">A private coastal sanctuary · Maldives</p>
      <nav aria-label="Footer navigation">
        {links.map(([label, id]) => <a key={id} href={'#' + id}>{label}</a>)}
      </nav>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Azure Resort</span>
        <a href="#home">Back to top <Arrow direction="up" /></a>
      </div>
    </div>
  </footer>
}
function App() {
  useSmoothScroll()
  return <><a href="#resort" className="skip-link">Skip to content</a><Header /><main><Hero /><Intro /><Stays /><Experiences /><Gallery /><Closing /></main><Footer /></>
}
createRoot(document.getElementById('root')).render(<AuthGate brand="AZURE RESORT"><App /></AuthGate>)

