import { lazy, Suspense } from 'react'
import './gameboy-portfolio.css'

const MiniBoyModel = lazy(() => import('./MiniBoyModel'))
const email = 'mailto:lucianouskes@outlook.com'
const github = 'https://github.com/luciano-andrde'
const linkedin = 'https://www.linkedin.com/in/luciano-andrade-filho/'

const projects = [
  { number: '01', title: 'Projeto 01', label: 'EM BREVE', tone: 'forest' },
  { number: '02', title: 'Projeto 02', label: 'EM BREVE', tone: 'sage' },
  { number: '03', title: 'Projeto 03', label: 'EM BREVE', tone: 'pink' },
  { number: '04', title: 'Projeto 04', label: 'EM BREVE', tone: 'plum' },
]

export default function GameBoyHero() {
  return <div className="mini-portfolio" data-experience="gameboy">
    <a className="mini-skip" href="#conteudo">Pular para o conteúdo</a>
    <header className="mini-header">
      <a href="/" className="mini-back" aria-label="Voltar ao início: escolher console"><span aria-hidden="true">←</span> Voltar aos consoles</a>
      <a className="mini-logo" href="#inicio">andrde<span>✳</span></a>
      <a className="mini-header-link" href="#contato">Vamos conversar <span aria-hidden="true">↗</span></a>
    </header>
    <main id="conteudo">
      <section className="mini-hero" id="inicio" aria-labelledby="mini-title">
        <div className="mini-hero-top"><span>UM PORTFÓLIO DE BOLSO</span><span>MINI BOY EDITION <b>●</b></span></div>
        <div className="mini-hero-copy">
          <p className="mini-kicker"><span aria-hidden="true">✳</span> OLÁ, EU SOU</p>
          <h1 id="mini-title">Luciano<br /><em>Andrade Filho</em><span className="mini-period">.</span></h1>
          <p className="mini-intro">[Uma pequena apresentação sobre mim e o que eu faço.]</p>
          <a className="mini-button" href="#projetos">Ver projetos <span aria-hidden="true">↘</span></a>
          <nav className="mini-quick-links" aria-label="Acessos rápidos">
            <a href={email}>E-mail</a><button disabled aria-label="Currículo em breve">Currículo <span>em breve</span></button><a href={github}>GitHub</a><a href={linkedin}>LinkedIn</a>
          </nav>
        </div>
        <div className="mini-hero-object" aria-hidden="true"><div className="mini-orbit mini-orbit-one" /><div className="mini-orbit mini-orbit-two" /><div className="mini-model"><Suspense fallback={null}><MiniBoyModel /></Suspense></div><span className="mini-object-caption">UMA NOVA PERSPECTIVA<br />PARA CADA IDEIA <b>↗</b></span></div>
        <div className="mini-hero-foot"><span>IDEIAS, PROJETOS & UM POUCO DE MIM</span><span>ROLE PARA EXPLORAR ↓</span></div>
      </section>
      <div className="mini-ticker" aria-hidden="true"><span>BOAS IDEIAS MERECEM SAIR DO PAPEL</span><b>✳</b><span>PRESS START TO EXPLORE</span><b>✳</b><span>BOAS IDEIAS MERECEM SAIR DO PAPEL</span></div>
      <nav className="mini-section-nav" aria-label="Navegação pelo portfólio"><span>EXPLORAR</span><a href="#projetos">Projetos</a><a href="#profissional">Experiência</a><a href="#academico">Formação</a><a href="#contato">Contato</a></nav>
      <section className="mini-section mini-projects" id="projetos" aria-labelledby="projects-title">
        <div className="mini-section-heading"><div><p className="mini-kicker">SELEÇÃO DE TRABALHOS <span>✳</span></p><h2 id="projects-title">Projetos<span className="mini-period" aria-hidden="true">.</span></h2></div><p>Ideias em movimento.<br />Histórias em construção.</p></div>
        <div className="mini-project-grid">
          {projects.map(project => <article className="mini-project" key={project.number}>
            <div className={`mini-project-art ${project.tone}`} aria-hidden="true"><span className="mini-art-top">ANDRDE / WORK {project.number}</span><div className="mini-art-window"><span>✳</span><strong>{project.number}</strong><small>EM BREVE</small></div><span className="mini-art-bottom">UMA IDEIA EM CONSTRUÇÃO ↗</span></div>
            <div className="mini-project-info"><div><span>{project.number} / {project.label}</span><h3>{project.title}</h3><p>[Descrição breve do projeto.]</p></div></div>
          </article>)}
        </div>
        <p className="mini-note"><span>✳</span> MAIS HISTÓRIAS EM BREVE</p>
      </section>
      <section className="mini-section mini-records" id="profissional" aria-labelledby="professional-title">
        <span id="trajetoria" />
        <div className="mini-records-heading"><p className="mini-kicker">ARQUIVO 01 / TRABALHO <span>✳</span></p><h2 id="professional-title">Experiência profissional</h2><p>Os lugares e as experiências que fazem parte da minha trajetória.</p></div>
        <div className="mini-record-list"><article className="mini-record"><div className="mini-record-image" aria-hidden="true"><span>REGISTRO / 01</span><b>✳</b><span>FAP ONLINE</span></div><div className="mini-record-content"><div className="mini-record-meta"><span>01 / EXPERIÊNCIA</span></div><div className="mini-record-title"><span className="mini-record-logo" aria-hidden="true">FAP</span><div><h3>FAP Online</h3><p>Experiência profissional</p></div></div><p className="mini-record-description">Confira mais detalhes da minha trajetória no <a href={linkedin}>LinkedIn ↗</a>.</p></div></article></div>
      </section>
      <section className="mini-section mini-records mini-records-academic" id="academico" aria-labelledby="academic-title">
        <div className="mini-records-heading"><p className="mini-kicker">ARQUIVO 02 / FORMAÇÃO <span>✳</span></p><h2 id="academic-title">Experiência acadêmica</h2><p>Conhecimento em construção, dentro e fora da sala de aula.</p></div>
        <div className="mini-record-list"><article className="mini-record"><div className="mini-record-image" aria-hidden="true"><span>FORMAÇÃO / 01</span><b>✳</b><span>2023 — 2027</span></div><div className="mini-record-content"><div className="mini-record-meta"><span>GRADUAÇÃO</span><span>2023 — 2027</span></div><div className="mini-record-title"><span className="mini-record-logo" aria-hidden="true">FSA</span><div><h3>Engenharia da Computação</h3><p>Centro Universitário Fundação Santo André</p></div></div><p className="mini-record-description">Formação em Engenharia da Computação no Centro Universitário Fundação Santo André.</p></div></article></div>
      </section>
      <section className="mini-contact" id="contato" aria-labelledby="contact-title">
        <div className="mini-contact-inner"><div className="mini-contact-heading"><p className="mini-kicker">FIM DE JOGO? AINDA NÃO. <span>✳</span></p><h2 id="contact-title">Contato</h2><p className="mini-contact-title">Próxima<br /><em>conexão</em><span>✳</span></p><p className="mini-contact-copy">[Uma mensagem para quem quiser conversar sobre ideias, projetos e oportunidades.]</p></div>
          <div className="mini-contact-console"><div className="mini-contact-device"><div className="mini-contact-model" aria-hidden="true"><Suspense fallback={null}><MiniBoyModel front /></Suspense></div><div className="mini-contact-screen"><p>ESCOLHA UM CANAL</p><div className="mini-contact-menu"><a href={email}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h12v8H2zM2 5l6 4 6-4" /></svg>E-mail</a><button disabled aria-label="Currículo em breve"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2h6l2 2v10H4zM6 7h4M6 10h4" /></svg>Currículo</button><a href={github}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4V2l3 2h2l3-2v2l2 2v4l-3 2v2H5v-2l-3-2V6zM6 8h.1M10 8h.1" /></svg>GitHub</a><a href={linkedin}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2h12v12H2zM5 7v4M5 5h.1M8 11V7h2v4M8 8l2-1" /></svg>LinkedIn</a></div><small>CURRÍCULO EM BREVE</small></div></div></div>
        </div>
      </section>
    </main>
    <footer className="mini-footer"><span>ANDRDE © PORTFÓLIO</span><span>FEITO PARA EXPLORAR <b>✳</b></span><a href="#inicio">VOLTAR AO TOPO ↑</a></footer>
  </div>
}
