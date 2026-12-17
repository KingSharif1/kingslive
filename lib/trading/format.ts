import type { ProfitFactor, SpyReferenceRow, Trade, Variant } from './types'

export function formatPct(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '–'
  const points = value * 100
  const sign = points > 0 ? '+' : ''
  return `${sign}${points.toFixed(digits)}%`
}

/** Share of time, weight, or a distance. Not a profit, so no plus sign. */
export function formatPortion(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '–'
  return `${(value * 100).toFixed(digits)}%`
}

export function formatUsd(value: number | null | undefined, signed = false): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '–'
  const abs = Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  if (!signed) return `${value < 0 ? '-' : ''}$${abs}`
  if (value > 0) return `+$${abs}`
  if (value < 0) return `-$${abs}`
  return `$${abs}`
}

export function formatPrice(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '–'
  return value.toFixed(2)
}

export function formatNum(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '–'
  return value.toFixed(digits)
}

export function formatProfitFactor(value: ProfitFactor | null | undefined): string {
  if (value === null || value === undefined) return '–'
  if (value === 'inf') return '∞'
  if (typeof value !== 'number' || Number.isNaN(value)) return '–'
  return value.toFixed(2)
}

export function formatPoints(diff: number | null | undefined): string {
  if (diff === null || diff === undefined || Number.isNaN(diff)) return '–'
  const points = diff * 100
  const sign = points > 0 ? '+' : ''
  return `${sign}${points.toFixed(2)} pts`
}

export function signedClass(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return ''
  if (value > 0) return 'pos'
  if (value < 0) return 'neg'
  return ''
}

export function profitFactorClass(value: ProfitFactor | null | undefined): string {
  if (value === 'inf') return 'pos'
  if (typeof value !== 'number' || Number.isNaN(value)) return ''
  if (value > 1) return 'pos'
  if (value < 1) return 'neg'
  return ''
}

export function formatWinRate(wins: number, trades: number): string {
  if (!trades) return '–'
  return `${((100 * wins) / trades).toFixed(0)}%`
}

export function splitLabel(split: string): string {
  if (split === 'in_sample') return 'in-sample'
  if (split === 'held_out') return 'held-out'
  return split
}

export function parseTimestamp(value: string): Date | null {
  const normalized = value.includes('T') ? value : value.replace(' ', 'T')
  const date = new Date(normalized)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatWhen(value: string | null | undefined, style: 'long' | 'short' = 'long'): string {
  if (!value) return '–'
  const date = parseTimestamp(value)
  if (!date) return value
  const options: Intl.DateTimeFormatOptions =
    style === 'short'
      ? { timeZone: 'America/Chicago', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }
      : {
          timeZone: 'America/Chicago',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
        }
  return `${date.toLocaleString('en-US', options)} CT`
}

export function formatParams(params: string): string {
  try {
    const parsed = JSON.parse(params) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return params
    return Object.entries(parsed as Record<string, unknown>)
      .map(([key, value]) => `${key}=${value === null ? 'null' : String(value)}`)
      .join(' · ')
  } catch {
    return params
  }
}

export function parseParams(params: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(params) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    return parsed as Record<string, unknown>
  } catch {
    return {}
  }
}

export function holdDiff(variant: Pick<Variant, 'total_return' | 'spy_buy_hold_return'>): number | null {
  if (variant.total_return === null || variant.total_return === undefined) return null
  if (variant.spy_buy_hold_return === null || variant.spy_buy_hold_return === undefined) return null
  return variant.total_return - variant.spy_buy_hold_return
}

export function closedTradeStats(trades: Trade[]): { closed: number; wins: number; pnl: number } {
  const closed = trades.filter((trade) => trade.pnl !== null && trade.pnl !== undefined)
  const pnl = closed.reduce((sum, trade) => sum + (trade.pnl ?? 0), 0)
  const wins = closed.filter((trade) => (trade.pnl ?? 0) > 0).length
  return { closed: closed.length, wins, pnl }
}

export interface BarSegment {
  left: number
  width: number
}

export function barScale(values: number[]): { zero: number; segment: (value: number) => BarSegment } {
  const finite = values.filter((value) => Number.isFinite(value))
  const lo = Math.min(0, ...(finite.length ? finite : [0]))
  const hi = Math.max(0, ...(finite.length ? finite : [0]))
  const span = hi - lo || 1
  const zero = ((0 - lo) / span) * 100
  return {
    zero,
    segment(value: number): BarSegment {
      const x = ((value - lo) / span) * 100
      return {
        left: Math.min(x, zero),
        width: Math.max(Math.abs(x - zero), 0.6),
      }
    },
  }
}

const SPY_REFERENCE_LINE =
  /^\s*(intraday|daily)\s+(in_sample|held_out|full)\s+(\d{4}-\d{2}-\d{2}) to (\d{4}-\d{2}-\d{2})\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s*$/

/** Pull the SPY buy-and-hold block out of backtest-summary.txt. Returns [] if the block is missing. */
export function parseSpyReference(reportText: string): SpyReferenceRow[] {
  const lines = reportText.split('\n')
  const start = lines.findIndex((line) => line.startsWith('SPY BUY-AND-HOLD REFERENCE'))
  if (start < 0) return []
  const rows: SpyReferenceRow[] = []
  for (let i = start + 1; i < lines.length; i++) {
    if (lines[i].trim() === '') {
      if (rows.length) break
      continue
    }
    const match = lines[i].match(SPY_REFERENCE_LINE)
    if (!match) continue
    rows.push({
      period: match[1],
      split: match[2],
      start: match[3],
      end: match[4],
      totalReturn: match[5],
      cagr: match[6],
      maxDrawdown: match[7],
      sharpe: match[8],
    })
  }
  return rows
}

export function sortVariants(variants: Variant[]): Variant[] {
  const order: Record<string, number> = { in_sample: 0, held_out: 1, full: 2 }
  return [...variants].sort(
    (a, b) => a.symbol.localeCompare(b.symbol) || (order[a.split] ?? 9) - (order[b.split] ?? 9),
  )
}
