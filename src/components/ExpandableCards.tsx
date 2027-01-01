import { useId, useState } from 'react'
import { ArrowUpRight, Plus, type LucideIcon } from 'lucide-react'

type Card = { title: string; summary: string; body: string; icon: LucideIcon; href?: string; link?: string }
export function ExpandableCards({ cards }: { cards: Card[] }) {
  const [selected, setSelected] = useState<number | null>(0)
  const id = useId()
  return <div className="expand-cards">
    {cards.map(({ title, summary, body, icon: Icon, href, link }, i) => <article className={'expand-card' + (selected === i ? ' expanded' : '')} key={title}>
      <button type="button" aria-expanded={selected === i} aria-controls={id + i} onClick={() => setSelected(selected === i ? null : i)}>
        <span className="feature-icon"><Icon size={21} /></span>
        <span className="expand-title"><strong>{title}</strong><small>{summary}</small></span>
        <Plus className="expand-plus" size={20} />
      </button>
      <div id={id + i} hidden={selected !== i} className="expand-content">
        <p>{body}</p>{href && <a className="text-link" href={href}>{link ?? 'Explore'} <ArrowUpRight size={15} /></a>}
      </div>
    </article>)}
  </div>
}