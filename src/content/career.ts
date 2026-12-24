/**
 * Career content. To add a job or a course, add an object to the matching list (most recent first).
 * Only `organization` is required: any field left out is simply not shown.
 */
export type CareerEntry = {
  organization: string
  /** Job title or course name. */
  title?: string
  /** Kind of contract, for example 'Estágio'. */
  type?: string
  /** Free text, for example 'mar 2024' or '2023'. */
  start?: string
  /** Leave out for something still in progress: it reads "Atual". */
  end?: string
  location?: string
  summary?: string
  /** Shown inside an expandable list. */
  highlights?: string[]
  skills?: string[]
  link?: { label: string, href: string }
}

export const professional: CareerEntry[] = [
  {
    organization: 'FAP Online',
    title: 'Junior Software Developer',
    type: 'Autônomo',
    start: 'abr 2026',
    location: 'São Caetano do Sul, SP (híbrido)',
  },
  {
    organization: 'SuperGeeks S.A.',
    title: 'Instructor',
    type: 'Estágio',
    start: 'jan 2024',
    end: 'dez 2025',
    location: 'São Caetano do Sul, SP (presencial)',
    summary: 'Ensinei programação de jogos e desenvolvimento web para crianças e adolescentes, traduzindo conceitos complexos em conteúdo claro e acessível.',
    highlights: [
      'Aulas baseadas em projetos práticos, unindo código e criatividade.',
      'Desenvolvimento de raciocínio lógico, resolução de problemas e trabalho em equipe.',
      'Jogos com Unity 6, Unreal Engine 4 (Blueprints), Godot 4 e Roblox.',
      'Desenvolvimento web com HTML5, CSS3, JavaScript, React e Electron.',
    ],
    skills: ['Unity', 'C#', 'Unreal Engine', 'Godot', 'GDScript', 'Roblox', 'Lua', 'JavaScript', 'React', 'Electron'],
  },
]

export const academic: CareerEntry[] = [
  { organization: 'Centro Universitário Fundação Santo André', title: 'Engenharia da Computação', start: '2023', end: '2027' },
]
