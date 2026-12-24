import { lazy, useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { academic, professional } from '../content/career'
import CareerList from './CareerList'
import type { CartridgeDesign } from './CartridgeShelf'
import Safe3D from './Safe3D'
import type { LcdScreen } from './mini-boy-lcd'
import { useMenuSound } from './useMenuSound'
import './gameboy-portfolio.css'

const MiniBoyModel = lazy(() => import('./MiniBoyModel'))
const CartridgeShelf = lazy(() => import('./CartridgeShelf'))
const emailAddress = 'lucianouscs@outlook.com'
const email = `mailto:${emailAddress}`
const github = 'https://github.com/luciano-andrde'
const linkedin = 'https://www.linkedin.com/in/luciano-andrade-filho/'
const intro = 'Estudante de Engenharia da Computação. Aqui ficam meus projetos, minha trajetória e como falar comigo.'

const sections: { id: Exclude<LcdScreen, 'title'>, label: string, action: string }[] = [
  { id: 'projetos', label: 'Projetos', action: 'Ver projetos' },
  { id: 'profissional', label: 'Experiência', action: 'Experiência' },
  { id: 'academico', label: 'Formação', action: 'Formação' },
  { id: 'contato', label: 'Contato', action: 'Contato' },
]

const projects: CartridgeDesign[] = [
  { number: '01', shell: '#a9ada0', ink: '#1c231d', scene: [1050, 30, 300] },
  { number: '02', shell: '#8fae5d', ink: '#1c231d', scene: [900, 205, 240] },
  { number: '03', shell: '#a8476d', ink: '#ffffff', scene: [690, 470, 300] },
  { number: '04', shell: '#6d5a80', ink: '#ffffff', scene: [1360, 590, 320] },
]

// Stands in for the 3D console, so the contact menu always has a screen behind it.
const flatConsole = <div className="mini-contact-flat" />

/** Types the text like a game dialogue. The full text stays in the page for assistive technology. */
function Dialogue({ text }: { text: string }) {
  const [length, setLength] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? text.length : 0)
  useEffect(() => {
    if (length >= text.length) return
    const timer = setTimeout(() => setLength(length + 2), 36)
    return () => clearTimeout(timer)
  }, [length, text])
  return <div className="mini-box mini-box-lcd mini-intro" onClick={() => setLength(text.length)}>
    <p className="mini-sr">{text}</p>
    <p aria-hidden="true">{text.slice(0, length)}<span className="mini-untyped">{text.slice(length)}</span></p>
  </div>
}

export default function GameBoyHero() {
  const [active, setActive] = useState('')
  const [cursor, setCursor] = useState(0)
  const [screen, setScreen] = useState<LcdScreen>('title')
  const [copyStatus, setCopyStatus] = useState<'idle' | 'ok' | 'error'>('idle')
  const [showContactModel, setShowContactModel] = useState(false)
  const contactRef = useRef<HTMLDivElement>(null)
  const shelfRef = useRef<HTMLUListElement>(null)
  const [slots, setSlots] = useState<HTMLElement[]>([])
  const [shelfReady, setShelfReady] = useState(false)
  const showShelf = useCallback(() => setShelfReady(true), [])
  const sound = useMenuSound()

  useEffect(() => {
    // The page is lazy loaded, so the browser cannot resolve the initial anchor on its own.
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })

    // The browser bar on phones follows the dark page.
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    const previousColor = themeColor?.content
    if (themeColor) themeColor.content = '#0f1a14'

    // The current section is the last one whose top has passed the upper part of the screen.
    let frame = 0
    const update = () => {
      frame = 0
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      const current = sections.filter(({ id }) => document.getElementById(id)!.getBoundingClientRect().top <= window.innerHeight * .4).at(-1)
      setActive(atEnd ? 'contato' : current?.id ?? '')
    }
    const schedule = () => { frame ||= requestAnimationFrame(update) }
    window.addEventListener('scroll', schedule, { passive: true })
    update()

    // The other 3D canvases are only created when the visitor gets close to them.
    const nearby = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue
        nearby.unobserve(target)
        if (target === contactRef.current) setShowContactModel(true)
        else setSlots([...target.querySelectorAll<HTMLElement>('.mini-cartridge')])
      }
    }, { rootMargin: '600px' })
    nearby.observe(contactRef.current!)
    nearby.observe(shelfRef.current!)

    return () => {
      window.removeEventListener('scroll', schedule)
      cancelAnimationFrame(frame)
      nearby.disconnect()
      if (themeColor && previousColor) themeColor.content = previousColor
    }
  }, [])

  function point(index: number) {
    if (index !== cursor || screen === 'title') sound.blip()
    setCursor(index)
    setScreen(sections[index].id)
  }

  function moveCursor(event: KeyboardEvent<HTMLElement>) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const links = event.currentTarget.querySelectorAll('a')
    links[(cursor + step + links.length) % links.length].focus()
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(emailAddress)
      setCopyStatus('ok')
      sound.blip()
    } catch {
      setCopyStatus('error')
    }
  }

  return <div className="mini-portfolio" data-experience="gameboy">
    <a className="mini-skip" href="#conteudo">Pular para o conteúdo</a>
    <header className="mini-header">
      <a href="/" className="mini-back" aria-label="Voltar ao início: consoles"><span aria-hidden="true">◀</span> Consoles</a>
      <a className="mini-logo" href="#inicio">andrde</a>
      <nav className="mini-menu" aria-label="Seções do portfólio" data-at-title={active === '' || undefined}>
        {sections.map(({ id, label }) => <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined} onClick={sound.blip}>{label}</a>)}
      </nav>
      <button className="mini-sound" type="button" aria-pressed={sound.enabled} aria-label="Som do menu" onClick={sound.toggle}>
        <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 4h2v4H1zM3 3h1v6H3zM4 2h1v8H4zM5 1h1v10H5z" />{sound.enabled ? <path d="M8 4h1v4H8zM10 2h1v8h-1z" /> : <path d="M8 4h1v1H8zM9 5h1v2H9zM8 7h1v1H8zM10 4h1v1h-1zM10 7h1v1h-1z" />}</svg>
      </button>
    </header>
    <main id="conteudo">
      <section className="mini-hero" id="inicio" aria-labelledby="mini-title">
        <div className="mini-hero-art" aria-hidden="true" />
        <div className="mini-hero-copy">
          <h1 id="mini-title">Luciano<br /><span>Andrade Filho</span></h1>
          <Dialogue text={intro} />
          <nav className="mini-title-menu" aria-label="Menu inicial" onKeyDown={moveCursor}>
            {sections.map(({ id, action }, index) => <a key={id} href={`#${id}`} data-cursor={cursor === index || undefined}
              onPointerEnter={() => point(index)} onFocus={() => point(index)}>{action}</a>)}
          </nav>
          <ul className="mini-quick-links" aria-label="Acessos rápidos">
            <li><a href={email}>E-mail</a></li>
            <li><a href={github}>GitHub</a></li>
            <li><a href={linkedin}>LinkedIn</a></li>
            <li><button disabled aria-label="Currículo em breve">Currículo em breve</button></li>
          </ul>
        </div>
        {/* Mouse shortcut for the menu beside it, so it stays out of the tab order. */}
        <a className="mini-hero-object" href={`#${sections[cursor].id}`} tabIndex={-1} aria-hidden="true">
          <div className="mini-model"><Safe3D><MiniBoyModel screen={screen} /></Safe3D></div>
        </a>
      </section>

      <section className="mini-section" id="projetos" aria-labelledby="projects-title">
        <div className="mini-section-heading">
          <h2 id="projects-title">Projetos</h2>
          <p>Os quatro primeiros cartuchos ainda estão sendo gravados.</p>
        </div>
        <div className="mini-shelf" data-ready={shelfReady || undefined}>
          <ul className="mini-project-grid" ref={shelfRef}>
            {projects.map(({ number, shell, ink }) => <li key={number}>
              <article className="mini-project">
                {/* Flat version, shown until the 3D cartridges are ready. */}
                <div className="mini-cartridge" aria-hidden="true" style={{ backgroundColor: shell, color: ink }}><b>andrde</b><span><strong>{number}</strong>Em breve</span></div>
                <h3>Projeto {number}</h3>
                <p className="mini-sr">Em breve</p>
              </article>
            </li>)}
          </ul>
          {slots.length > 0 && <div className="mini-shelf-canvas" aria-hidden="true"><Safe3D><CartridgeShelf designs={projects} slots={slots} onReady={showShelf} /></Safe3D></div>}
        </div>
      </section>

      <div className="mini-records mini-dither">
        <section className="mini-career" id="profissional" aria-labelledby="professional-title">
          <span id="trajetoria" className="mini-anchor" />
          <div className="mini-career-heading">
            <h2 id="professional-title">Experiência profissional</h2>
            <a className="mini-record-link" href={linkedin}>Ver perfil no LinkedIn</a>
          </div>
          <CareerList entries={professional} />
        </section>
        <section className="mini-career" id="academico" aria-labelledby="academic-title">
          <div className="mini-career-heading"><h2 id="academic-title">Experiência acadêmica</h2></div>
          <CareerList entries={academic} />
        </section>
      </div>

      <section className="mini-contact" id="contato" aria-labelledby="contact-title">
        <div className="mini-contact-inner">
          <div>
            <h2 id="contact-title">Contato</h2>
            <p className="mini-contact-copy">Quer conversar sobre um projeto ou uma oportunidade? Escolha um canal na tela do console.</p>
            <div className="mini-box mini-contact-address">
              <p>{emailAddress}</p>
              <button className="mini-button" type="button" onClick={copyEmail}>Copiar e-mail</button>
            </div>
            <p className="mini-copy-status" role="status">
              {copyStatus === 'ok' && 'E-mail copiado.'}
              {copyStatus === 'error' && 'Não foi possível copiar. Selecione o endereço acima.'}
            </p>
          </div>
          <div className="mini-contact-console" ref={contactRef}>
            <div className="mini-contact-device">
              <div className="mini-contact-model" aria-hidden="true">{showContactModel ? <Safe3D fallback={flatConsole}><MiniBoyModel front /></Safe3D> : flatConsole}</div>
              <div className="mini-contact-screen">
                <div className="mini-contact-menu">
                  <a href={email} onPointerEnter={sound.blip}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h12v8H2zM2 5l6 4 6-4" /></svg>E-mail</a>
                  <button disabled aria-label="Currículo em breve"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2h6l2 2v10H4zM6 7h4M6 10h4" /></svg>Currículo</button>
                  <a href={github} onPointerEnter={sound.blip}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4V2l3 2h2l3-2v2l2 2v4l-3 2v2H5v-2l-3-2V6zM6 8h.1M10 8h.1" /></svg>GitHub</a>
                  <a href={linkedin} onPointerEnter={sound.blip}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2h12v12H2zM5 7v4M5 5h.1M8 11V7h2v4M8 8l2-1" /></svg>LinkedIn</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
    <footer className="mini-footer"><span>© andrde</span><span>Modelo 3D de <a href="https://skfb.ly/o8DRy">Lokeig</a>, adaptado, <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a></span><a href="#inicio">Voltar ao topo</a></footer>
  </div>
}
