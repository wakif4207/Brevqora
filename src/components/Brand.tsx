export function Brand({ footer = false, href = "#top" }: { footer?: boolean; href?: string }) {
  return <a className={`brand ${footer ? 'brand-footer' : ''}`} href={href} aria-label="Brevqora home">
    <img className="brand-mark" src="/logo.png" alt="" />
    <span>Brevqora</span>
  </a>
}
