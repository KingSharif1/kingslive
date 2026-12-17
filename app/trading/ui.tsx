import type { ReactNode } from 'react'
import { barScale, formatPct, signedClass } from '@/lib/trading/format'
import type { Variant } from '@/lib/trading/types'

export function Badge({
  kind,
  children,
}: {
  kind?: 'sim' | 'shadow' | 'paper' | 'warn'
  children: ReactNode
}) {
  return <span className={kind ? `badge ${kind}` : 'badge'}>{children}</span>
}

export function ModeBadge({ mode }: { mode: string }) {
  if (!mode) return <Badge>–</Badge>
  if (mode.includes('replay')) return <Badge kind="sim">{mode} · simulated</Badge>
  if (mode.startsWith('paper')) return <Badge kind="paper">{mode}</Badge>
  if (mode.startsWith('shadow')) return <Badge kind="shadow">{mode}</Badge>
  return <Badge>{mode}</Badge>
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>
}

export function Table({
  head,
  children,
}: {
  head: { label: string; left?: boolean }[]
  children: ReactNode
}) {
  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            {head.map((column) => (
              <th key={column.label} scope="col" className={column.left ? 'l' : undefined}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

export function ReturnBars({ rows }: { rows: Variant[] }) {
  if (!rows.length) return null
  const values = rows.flatMap((row) => [row.total_return, row.spy_buy_hold_return])
  const { zero, segment } = barScale(values)
  return (
    <div className="bars">
      {rows.map((row) => {
        const strategyBar = segment(row.total_return)
        const holdBar = segment(row.spy_buy_hold_return)
        return (
          <div className="bar-row" key={`${row.symbol}-${row.split}`}>
            <div className="bl">
              <span>
                {row.symbol} · full period
              </span>
              <span>
                <span className={signedClass(row.total_return)}>{formatPct(row.total_return)}</span>
                {' vs hold '}
                <span className={signedClass(row.spy_buy_hold_return)}>{formatPct(row.spy_buy_hold_return)}</span>
              </span>
            </div>
            <div className="track" aria-hidden="true">
              <div className="zero" style={{ left: `${zero}%` }} />
              <div className="fill strategy" style={{ left: `${strategyBar.left}%`, width: `${strategyBar.width}%` }} />
            </div>
            <div className="track thin" aria-hidden="true">
              <div className="zero" style={{ left: `${zero}%` }} />
              <div className="fill hold" style={{ left: `${holdBar.left}%`, width: `${holdBar.width}%` }} />
            </div>
          </div>
        )
      })}
      <div className="legend">
        <span>
          <i className="swatch strategy" /> Strategy (simulated)
        </span>
        <span>
          <i className="swatch hold" /> Buy and hold
        </span>
      </div>
    </div>
  )
}
