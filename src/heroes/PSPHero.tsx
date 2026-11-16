import './heroes.css'

export default function PSPHero() {
  return <main className="hero-page psp-hero" data-experience="psp">
    <header className="hero-nav"><a href="/" aria-label="Voltar ao início: escolher console">← Voltar aos consoles</a><span aria-hidden="true">ANDRDE / PSP</span></header>
    <section className="psp-stage">
      <div className="psp-wave-field" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="psp-orbit" aria-hidden="true"><div className="psp-disc"><span>andrde</span></div></div>
      <div className="psp-heading"><h1>Luciano<br /><strong>Andrade Filho</strong></h1><p>[TODO: apresentação profissional]</p></div>
      <div className="psp-xmb" aria-hidden="true"><span>△</span><span>○</span><span className="psp-xmb-current">✕</span><span>□</span></div>
      <div className="psp-caption" aria-hidden="true">PORTFÓLIO <span>•</span> ANDRDE</div>
    </section>
  </main>
}
