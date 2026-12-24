import { academic, professional } from '../content/career'

export type LcdScreen = 'title' | 'projetos' | 'profissional' | 'academico' | 'contato'

export const LCD_WIDTH = 320
export const LCD_HEIGHT = 288
const ink = '#23401f'
const count = (total: number, one: string, many: string) => `${total} ${total === 1 ? one : many}`

const screens: Record<Exclude<LcdScreen, 'title'>, { title: string, detail: string, icon: string[] }> = {
  projetos: { title: 'Projetos', detail: '4 cartuchos', icon: [
    '1111111111..', '1..........1', '1.11111111.1', '1..........1', '1.11111111.1', '1.1......1.1',
    '1.1..11..1.1', '1.1..11..1.1', '1.1......1.1', '1.11111111.1', '1....11....1', '111111111111'] },
  profissional: { title: 'Experiência', detail: count(professional.length, 'empresa', 'empresas'), icon: [
    '............', '....1111....', '....1..1....', '111111111111', '1..........1', '1..........1',
    '11111..11111', '1...1111...1', '1..........1', '1..........1', '111111111111', '............'] },
  academico: { title: 'Formação', detail: count(academic.length, 'curso', 'cursos'), icon: [
    '............', '.....11.....', '...111111...', '.1111111111.', '111111111111', '.1111111111.',
    '...111111..1', '..1..11..1.1', '..1......1.1', '..11....11.1', '....1111....', '............'] },
  contato: { title: 'Contato', detail: 'Escolha um canal', icon: [
    '............', '111111111111', '11........11', '1.1......1.1', '1..1....1..1', '1...1..1...1',
    '1....11....1', '1..........1', '1..........1', '1..........1', '111111111111', '............'] },
}

/** Draws one LCD frame. `drop` (0 to 1) is how far the name has fallen on the title screen. */
export function drawLcd(context: CanvasRenderingContext2D, screen: LcdScreen, drop = 1) {
  context.clearRect(0, 0, LCD_WIDTH, LCD_HEIGHT)
  context.fillStyle = ink
  context.textAlign = 'center'
  const text = (value: string, y: number, size: number) => {
    context.font = `${size}px "Jersey 20", monospace`
    context.fillText(value, LCD_WIDTH / 2, y)
  }

  if (screen === 'title') {
    text('andrde', -20 + 160 * drop, 104)
    if (drop === 1) text('▶ START', 226, 46)
    return
  }

  const { title, detail, icon } = screens[screen]
  const pixel = 8
  const left = (LCD_WIDTH - 12 * pixel) / 2
  icon.forEach((row, y) => [...row].forEach((cell, x) => {
    if (cell === '1') context.fillRect(left + x * pixel, 32 + y * pixel, pixel, pixel)
  }))
  text(title, 198, 66)
  text(detail, 248, 40)
}
