import type { CareerEntry } from '../content/career'

export default function CareerList({ entries }: { entries: CareerEntry[] }) {
  return <ol className="mini-career-list">
    {entries.map(({ organization, title, type, start, end, location, summary, highlights, skills, link }) =>
      <li key={`${organization}-${title}-${start}`}>
        <article className="mini-box mini-record">
          <h3>{title ?? organization}</h3>
          {(title || type) && <p>{[title && organization, type].filter(Boolean).join(', ')}</p>}
          {start && <p className="mini-record-period">{start} — {end ?? 'Atual'}</p>}
          {location && <p>{location}</p>}
          {summary && <p className="mini-record-summary">{summary}</p>}
          {!!highlights?.length && <details>
            <summary>Ver detalhes</summary>
            <ul>{highlights.map(item => <li key={item}>{item}</li>)}</ul>
          </details>}
          {!!skills?.length && <ul className="mini-record-skills" aria-label="Tecnologias e habilidades">{skills.map(skill => <li key={skill}>{skill}</li>)}</ul>}
          {link && <a className="mini-record-link" href={link.href}>{link.label}</a>}
        </article>
      </li>)}
  </ol>
}
