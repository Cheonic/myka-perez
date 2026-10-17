import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import AvatarPortrait from './AvatarPortrait'
import './styles.css'

type Page = 'home' | 'work' | 'about' | 'services' | 'approach' | 'contact'

const pages: { id: Page; label: string }[] = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'approach', label: 'Approach' },
  { id: 'contact', label: 'Contact' },
]

type SocialPlatform = 'facebook' | 'instagram' | 'linkedin' | 'behance' | 'pinterest'

const socialLinks: { label: string; href: string; platform: SocialPlatform }[] = [
  { label: 'Facebook', href: 'https://www.facebook.com/your-profile', platform: 'facebook' },
  { label: 'Instagram', href: 'https://www.instagram.com/your-profile/', platform: 'instagram' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/your-profile/', platform: 'linkedin' },
  { label: 'Behance', href: 'https://www.behance.net/your-profile', platform: 'behance' },
  { label: 'Pinterest', href: 'https://www.pinterest.com/your-profile/', platform: 'pinterest' },
]

const messengerUrl = 'https://m.me/your-facebook-profile'

export default function App() {
  const reducedMotion = useReducedMotion()
  const gaze = useRef({ x: 0, y: 0 })
  const homeScene = useRef<HTMLVideoElement>(null)
  const [activePage, setActivePage] = useState<Page>('home')

  useEffect(() => {
    const resetGaze = () => {
      gaze.current.x = 0
      gaze.current.y = 0
    }

    const followPointer = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      const pointerX = (event.clientX / window.innerWidth - 0.5) * 2
      const pointerY = (event.clientY / window.innerHeight - 0.5) * 2
      const targetX = reducedMotion ? 0 : Math.max(-1, Math.min(1, pointerX))
      const targetY = reducedMotion ? 0 : Math.max(-1, Math.min(1, pointerY))
      gaze.current.x = targetX
      gaze.current.y = targetY
    }

    window.addEventListener('pointermove', followPointer, { passive: true })
    window.addEventListener('pointerleave', resetGaze)
    return () => {
      window.removeEventListener('pointermove', followPointer)
      window.removeEventListener('pointerleave', resetGaze)
    }
  }, [reducedMotion])

  useEffect(() => {
    const video = homeScene.current
    const section = document.getElementById('home')
    if (activePage !== 'home' || !video || !section || reducedMotion || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => undefined)
      else video.pause()
    }, { threshold: 0.15 })
    observer.observe(section)
    return () => {
      observer.disconnect()
      video.pause()
    }
  }, [activePage, reducedMotion])

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>('.reveal-on-scroll'))
    if (reducedMotion || !('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' })
    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [activePage, reducedMotion])

  const navigate = (page: Page) => {
    setActivePage(page)
    window.scrollTo(0, 0)
  }

  const moveLight = (event: ReactPointerEvent<HTMLElement>) => {
    if (reducedMotion || event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--light-x', `${event.clientX - bounds.left}px`)
    event.currentTarget.style.setProperty('--light-y', `${event.clientY - bounds.top}px`)
  }

  return (
    <div className="site-shell" data-reduced-motion={reducedMotion}>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <button className="brand" type="button" onClick={() => navigate('home')} aria-label="Myka Perez, home">
          <span className="brand-mark">M</span>
          <span className="brand-name">Myka Perez</span>
        </button>

        <nav className="main-nav" aria-label="Main navigation">
          {pages.map(({ id, label }) => (
            <button
              className="nav-button"
              type="button"
              key={id}
              aria-current={activePage === id ? 'location' : undefined}
              onClick={() => navigate(id)}
            >
              {label}
            </button>
          ))}
        </nav>

      </header>

      <main id="main" className="main-content">
        <div className="page-view">
          {activePage === 'home' && (
            <section id="home" data-page-section className="home-hero" aria-labelledby="hero-title" onPointerMove={moveLight}>
              {reducedMotion ? (
                <img className="home-hero-image" src="/home-hero-poster.png" alt="" aria-hidden="true" />
              ) : (
                <video
                  ref={homeScene}
                  className="home-hero-video"
                  src="/home-hero-background.mp4"
                  poster="/home-hero-poster.png"
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  aria-hidden="true"
                  tabIndex={-1}
                />
              )}
              <div className="home-hero-shade" aria-hidden="true" />
              <div className="hero-light" aria-hidden="true" />

              <div className="hero-copy hero-copy--left">
                <p className="eyebrow"><span className="eyebrow-dot" /> Aspiring email designer</p>
                <h1 id="hero-title">Email design<br />&amp; retention</h1>
                <p className="hero-intro">I create thoughtful email experiences for e-commerce brands, with clean layouts, strong product stories, and customer-focused design.</p>
                <div className="hero-actions">
                  <button className="button button--dark" type="button" onClick={() => navigate('work')}>
                    See my work <span className="button-arrow" aria-hidden="true">↗</span>
                  </button>
                  <button className="button button--outline" type="button" onClick={() => navigate('services')}>
                    View services <span className="button-arrow" aria-hidden="true">↗</span>
                  </button>
                </div>
              </div>

              <div className="hero-status">
                <p><span className="availability-dot" /> <span>E-commerce focused</span></p>
                <p>Figma <span>·</span> Canva <span>·</span> Klaviyo</p>
                <p>Email design &amp; retention</p>
              </div>

              <nav className="hero-socials" aria-label="Social media links">
                {socialLinks.map(({ label, href, platform }) => (
                  <a className="hero-social-link" href={href} key={platform} target="_blank" rel="noreferrer" aria-label={label} title={label}>
                    <SocialIcon platform={platform} />
                  </a>
                ))}
              </nav>

              <div className="hero-bottom">
                <p className="light-note"><span className="note-spark" aria-hidden="true">✦</span> Move the light</p>
                <span className="hero-index">01 <i>/</i> 06</span>
              </div>
            </section>
          )}

          {activePage === 'work' && <WorkPage reducedMotion={reducedMotion} onNavigate={navigate} />}
          {activePage === 'about' && <AboutPage onNavigate={navigate} gaze={gaze} />}
          {activePage === 'services' && <ServicesPage onNavigate={navigate} />}
          {activePage === 'approach' && <ApproachPage onNavigate={navigate} />}
          {activePage === 'contact' && <ContactPage />}
        </div>
      </main>
      <a className="floating-message-button" href={messengerUrl} target="_blank" rel="noreferrer" aria-label="Message Myka on Messenger" title="Message on Messenger">
        <svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true" focusable="false">
          <path fill="currentColor" d="M12 2C6.48 2 2 6.18 2 11.3c0 2.93 1.42 5.55 3.7 7.22V22l3.39-1.86c.9.25 1.88.39 2.91.39 5.52 0 10-4.16 10-9.23C22 6.18 17.52 2 12 2Zm1.08 12.43-2.56-2.73-4.96 2.73 5.46-5.8 2.6 2.72 4.9-2.72-5.44 5.8Z" />
        </svg>
      </a>
    </div>
  )
}

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  const common = { viewBox: '0 0 24 24', width: 19, height: 19, 'aria-hidden': true as const, focusable: false as const }

  if (platform === 'facebook') {
    return <svg {...common}><path fill="currentColor" d="M13.55 21v-8.22h2.76l.41-3.2h-3.17V7.54c0-.93.26-1.56 1.59-1.56h1.69V3.12A22.4 22.4 0 0 0 14.37 3c-2.43 0-4.1 1.48-4.1 4.2v2.38H7.52v3.2h2.75V21h3.28Z" /></svg>
  }

  if (platform === 'instagram') {
    return <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" /><circle cx="12" cy="12" r="4.1" /><circle cx="17.7" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
  }

  if (platform === 'linkedin') {
    return <svg {...common} fill="currentColor"><path d="M5.2 8.6a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6ZM3.7 10h3v10h-3zM9 10h2.9v1.4h.04c.4-.76 1.4-1.56 2.9-1.56 3.1 0 3.67 2.04 3.67 4.69V20h-3v-4.85c0-1.16-.02-2.65-1.62-2.65s-1.87 1.27-1.87 2.57V20H9z" /></svg>
  }

  if (platform === 'behance') {
    return <svg {...common}><text x="12" y="17" fill="currentColor" fontFamily="Arial, sans-serif" fontSize="14" fontWeight="700" letterSpacing="-1" textAnchor="middle">Bē</text></svg>
  }

  return <svg {...common} fill="currentColor"><path d="M12.04 2C6.53 2 3.8 5.95 3.8 9.22c0 1.99.75 3.76 2.36 4.42.26.11.5 0 .57-.28.05-.2.18-.7.23-.91.08-.28.05-.38-.16-.63-.47-.56-.77-1.29-.77-2.32 0-3 2.25-5.69 5.86-5.69 3.2 0 4.95 1.96 4.95 4.58 0 3.44-1.52 6.35-3.78 6.35-1.25 0-2.18-1.03-1.88-2.3.36-1.52 1.06-3.16 1.06-4.26 0-.98-.53-1.8-1.62-1.8-1.28 0-2.31 1.32-2.31 3.09 0 1.13.38 1.9.38 1.9l-1.53 6.49c-.45 1.91-.07 4.25-.04 4.49.02.14.2.17.29.07.12-.16 1.66-2.06 2.18-3.91.15-.52.85-3.31.85-3.31.42.8 1.65 1.5 2.96 1.5 3.9 0 6.55-3.56 6.55-8.32C19.8 5.35 16.54 2 12.04 2Z" /></svg>
}

function WorkPage({ reducedMotion, onNavigate }: { reducedMotion: boolean; onNavigate: (page: Page) => void }) {
  const scene = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = scene.current
    const section = document.getElementById('work')
    if (!video || !section || reducedMotion || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => undefined)
      else video.pause()
    }, { threshold: 0.2 })
    observer.observe(section)
    return () => {
      observer.disconnect()
      video.pause()
    }
  }, [reducedMotion])

  return (
    <div id="work" data-page-section className="page-section page-section--work">
      <section className="work-hero" aria-labelledby="work-page-title">
        {reducedMotion ? (
          <img className="work-hero-image" src="/work-scene.png" alt="Myka working at her desk in a warm-lit studio" />
        ) : (
          <video ref={scene} className="work-hero-video" src="/work-scene-motion.mp4" poster="/work-scene.png" preload="none" loop muted playsInline aria-label="Myka working at her desk, typing on her laptop" />
        )}
        <div className="work-hero-shade" aria-hidden="true" />
        <div className="work-hero-copy reveal-on-scroll">
          <p className="eyebrow eyebrow--light"><span className="eyebrow-dot" /> Selected work</p>
          <h1 id="work-page-title">Email design<br />that <em>connects.</em></h1>
          <p>Campaign concepts for product launches, promotions, newsletters, and seasonal moments.</p>
        </div>
        <span className="work-hero-caption">EMAIL CAMPAIGNS &middot; RETENTION &middot; CUSTOMER JOURNEYS</span>
      </section>
      <section className="content-page work-page section-wrap" aria-label="Selected projects">
        <div className="page-kicker reveal-on-scroll"><span>01 / PROJECTS</span><span className="section-rule" /><span>IDEAS IN MOTION</span></div>
        <ProjectGrid />
        <div className="work-cta reveal-on-scroll">
          <p>Have a campaign in mind?</p>
          <button className="button button--dark" type="button" onClick={() => onNavigate('contact')}>
            Let’s work together <span className="button-arrow" aria-hidden="true">↗</span>
          </button>
        </div>
      </section>
      <PageFooter />
    </div>
  )
}

function AboutPage({ onNavigate, gaze }: { onNavigate: (page: Page) => void; gaze: { current: { x: number; y: number } } }) {
  return (
    <>
      <section id="about" data-page-section className="content-page section-wrap about-page" aria-labelledby="about-title">
        <div className="about-layout">
          <div className="about-avatar-panel reveal-on-scroll">
            <div className="hero-person about-avatar-person"><AvatarPortrait gaze={gaze} /></div>
            <span className="about-avatar-caption"><span className="availability-dot" /> MYKA PEREZ · CREATIVE PRACTICE</span>
          </div>
          <div className="about-info">
            <PageHeading index="02" label="ABOUT ME" titleId="about-title" title={<>Email design,<br />made for <em>people.</em></>} />
            <div className="about-copy reveal-on-scroll">
              <p>I’m Myka Perez, an aspiring email designer passionate about creating visually appealing email experiences for e-commerce brands. I focus on clean layouts, brand consistency, product presentation, and customer-focused design.</p>
              <p>I use Figma, Canva, and Klaviyo to create email design concepts and support email marketing projects.</p>
              <p className="eyebrow about-skills-label">Skills &amp; tools</p>
              <FocusList />
              <button className="button button--dark" type="button" onClick={() => onNavigate('work')}>Explore my work <span className="button-arrow" aria-hidden="true">↗</span></button>
            </div>
          </div>
        </div>
      </section>
      <PageFooter />
    </>
  )
}

function ServicesPage({ onNavigate }: { onNavigate: (page: Page) => void }) {
  const services = [
    'Email Campaign Design',
    'Promotional Emails & Newsletters',
    'Email Design Concepts',
    'Klaviyo Campaign Support',
    'Customer Lifecycle Flow Mapping',
    'E-commerce Social Media Ad Design',
  ]

  return (
    <>
      <section id="services" data-page-section className="content-page section-wrap services-page" aria-labelledby="services-title">
        <PageHeading index="03" label="SERVICES" titleId="services-title" title={<>Thoughtful support<br /><em>for every send.</em></>} />
        <div className="services-grid">
          {services.map((service, index) => (
            <article className="service-item reveal-on-scroll" key={service}>
              <span className="service-index">0{index + 1}</span>
              <h2>{service}</h2>
              <span className="service-arrow" aria-hidden="true">↗</span>
            </article>
          ))}
        </div>
        <div className="services-cta reveal-on-scroll">
          <p>Need support for an upcoming campaign?</p>
          <button className="button button--dark" type="button" onClick={() => onNavigate('contact')}>Let’s talk <span className="button-arrow" aria-hidden="true">↗</span></button>
        </div>
      </section>
      <PageFooter />
    </>
  )
}

function ApproachPage({ onNavigate }: { onNavigate: (page: Page) => void }) {
  return (
    <>
      <section id="approach" data-page-section className="content-page section-wrap approach-page" aria-labelledby="approach-title">
        <PageHeading index="04" label="MY APPROACH" titleId="approach-title" title={<>Design with<br /><em>purpose &amp; care.</em></>} />
        <div className="approach-card reveal-on-scroll">
          <p className="eyebrow"><span className="eyebrow-dot" /> Clear, consistent, customer-focused</p>
          <p className="approach-statement">I believe good design should do more than look good. It should communicate clearly, reflect a brand’s identity, and create a better customer experience.</p>
          <p className="approach-copy">My goal is to create thoughtful, engaging, and consistent email designs that help e-commerce brands connect with their audiences.</p>
          <button className="button button--dark" type="button" onClick={() => onNavigate('contact')}>Let’s work together <span className="button-arrow" aria-hidden="true">↗</span></button>
        </div>
      </section>
      <PageFooter />
    </>
  )
}

function ContactPage() {
  return (
    <>
      <section id="contact" data-page-section className="content-page section-wrap contact-page" aria-labelledby="contact-title">
        <div className="page-kicker reveal-on-scroll"><span>05 / CONTACT</span><span className="section-rule" /><span>MYKA PEREZ</span></div>
        <p className="eyebrow reveal-on-scroll"><span className="eyebrow-dot" /> Email design &amp; retention</p>
        <h1 id="contact-title" className="reveal-on-scroll">Let’s make<br />emails <em>connect.</em></h1>
        <p className="contact-intro reveal-on-scroll">Have an e-commerce campaign in mind? I’d love to help you create something thoughtful and customer-focused.</p>
        <div className="contact-details reveal-on-scroll">
          <span><b>Name</b>Myka Perez</span>
          <span><b>Specialization</b>Email Design &amp; Retention</span>
          <span><b>Tools</b>Figma · Canva · Klaviyo</span>
        </div>
        <a className="button button--dark contact-button reveal-on-scroll" href="mailto:hello@mykaperez.com?subject=Email%20design%20inquiry">Email Myka <span className="button-arrow" aria-hidden="true">↗</span></a>
        <p className="contact-email reveal-on-scroll">hello@mykaperez.com</p>
      </section>
      <PageFooter />
    </>
  )
}

function PageHeading({ index, label, title, titleId }: { index: string; label: string; title: React.ReactNode; titleId?: string }) {
  return (
    <div className="page-heading reveal-on-scroll">
      <div className="page-kicker"><span>{index} / {label}</span><span className="section-rule" /><span>MYKA PEREZ</span></div>
      <h1 id={titleId}>{title}</h1>
    </div>
  )
}

function ProjectGrid() {
  return (
    <div className="project-grid">
      <article className="project-card reveal-on-scroll">
        <div className="project-art art-lumen"><div className="lumen-orb" /><div className="lumen-ring" /><span className="art-wordmark">INBOX</span><span className="art-caption">LAUNCHES · PROMOS · NEWSLETTERS</span></div>
        <div className="project-info"><div><span className="project-number">01</span><h2>Email Design Gallery</h2><p>Product launches · Promotions · Newsletters</p></div><span className="project-arrow" aria-hidden="true">↗</span></div>
      </article>
      <article className="project-card reveal-on-scroll">
        <div className="project-art art-forme"><div className="forme-shape forme-shape--a" /><div className="forme-shape forme-shape--b" /><span className="forme-title">PLAN<br />CREATE<br /><em>SEND.</em></span><span className="art-caption">KLAVIYO · CAMPAIGN SUPPORT</span></div>
        <div className="project-info"><div><span className="project-number">02</span><h2>Klaviyo &amp; Campaign Execution</h2><p>Campaign organization &middot; Creative preparation &middot; Platform support</p></div><span className="project-arrow" aria-hidden="true">↗</span></div>
      </article>
      <article className="project-card reveal-on-scroll">
        <div className="project-art art-afterglow"><div className="afterglow-sun" /><div className="afterglow-grid" /><span className="afterglow-word">LIFECYCLE<br />FLOWS</span><span className="art-caption">WELCOME · CART · POST-PURCHASE</span></div>
        <div className="project-info"><div><span className="project-number">03</span><h2>Lifecycle Flow Maps</h2><p>Visual journeys &middot; Welcome &middot; Abandoned cart &middot; Post-purchase &middot; Win-back</p></div><span className="project-arrow" aria-hidden="true">↗</span></div>
      </article>
      <article className="project-card reveal-on-scroll">
        <div className="project-art art-social"><div className="social-creative"><span className="social-product" /><span className="social-ad-copy">GOOD<br />SKIN<br /><em>DAILY.</em></span><span className="social-ad-label">A SIMPLE ROUTINE</span></div><span className="art-caption">PRODUCT-FOCUSED AD CREATIVE</span></div>
        <div className="project-info"><div><span className="project-number">04</span><h2>Social Media Ad Creative</h2><p>Product-focused concepts &middot; Communicate value &middot; Attract attention</p></div><span className="project-arrow" aria-hidden="true">↗</span></div>
      </article>
    </div>
  )
}

function FocusList({ compact = false }: { compact?: boolean }) {
  const areas = [
    'Email campaign design',
    'E-commerce email marketing',
    'Promotional email design',
    'Lifecycle flow mapping',
    'Social media ad creative',
    'Figma',
    'Canva',
    'Klaviyo',
  ]
  return (
    <div className={`focus-list${compact ? ' focus-list--compact' : ' reveal-on-scroll'}`} aria-label="Skills and tools">
      {areas.map((area, index) => <span key={area}>{area}{index < areas.length - 1 && <i aria-hidden="true" />}</span>)}
    </div>
  )
}

function PageFooter() {
  return (
    <footer className="page-footer section-wrap">
      <span>THOUGHTFUL EMAILS, BUILT FOR CONNECTION.</span>
      <span>MYKA PEREZ · 2026</span>
    </footer>
  )
}

function useReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setReducedMotion(media.matches)
    media.addEventListener('change', updatePreference)
    return () => media.removeEventListener('change', updatePreference)
  }, [])

  return reducedMotion
}
