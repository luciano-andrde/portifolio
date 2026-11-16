import GameBoyHero from './heroes/GameBoyHero'
import PSPHero from './heroes/PSPHero'
import EDSHero from './heroes/EDSHero'

export default function PortfolioPlaceholder() {
  const { pathname, hash } = window.location
  const path = pathname.replace(/\/+$/, '').toLowerCase()
  if (path === '/psp') return <PSPHero />
  if (path === '/eds' || path === '/3ds') return <EDSHero />
  if (path === '/gameboy') return <GameBoyHero />
  if (['#psp', '#ps2'].includes(hash)) return <PSPHero />
  if (hash === '#3ds' || hash === '#eds') return <EDSHero />
  return <GameBoyHero />
}
