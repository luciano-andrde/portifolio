import './heroes.css'

export default function EDSHero() {
  return <main className="hero-page eds-hero" data-experience="3ds">
    <header className="hero-nav"><a href="/" aria-label="Voltar ao início: escolher console">← Voltar aos consoles</a><span aria-hidden="true">ANDRDE / EDS</span></header>
    <section className="eds-stage">
      <div className="eds-upper">
        <div className="eds-heading"><h1>Luciano<br />Andrade Filho</h1><p>[TODO: apresentação profissional]</p></div>
        <div className="eds-depth" aria-hidden="true"><span>3D</span><i /></div>
        <div className="eds-object" aria-hidden="true"><div className="eds-object-face">A</div></div>
      </div>
      <div className="eds-hinge" aria-hidden="true"><i /><i /><i /></div>
      <div className="eds-lower" aria-hidden="true"><div className="eds-tiles"><span /><span className="eds-tile-active">A</span><span /><span /></div><div className="eds-lower-label">ANDRDE <span>PORTFÓLIO</span></div></div>
    </section>
  </main>
}
