import { describe, expect, it } from 'vitest'
import {
  barScale,
  closedTradeStats,
  formatPct,
  formatProfitFactor,
  formatUsd,
  formatWhen,
  parseSpyReference,
} from './format'
import { isTradingHost, tradingPathname } from './host'
import { backtestReport, snapshot } from './snapshot'

describe('trading formats', () => {
  it('formats percents, dollars, and an infinite profit factor from the snapshot scale', () => {
    expect(formatPct(0.00660538486923179)).toBe('+0.66%')
    expect(formatPct(-0.0993857984704728)).toBe('-9.94%')
    expect(formatPct(0)).toBe('0.00%')
    expect(formatProfitFactor('inf')).toBe('∞')
    expect(formatProfitFactor(1.3180439017924384)).toBe('1.32')
    expect(formatUsd(246.05567111511072, true)).toBe('+$246.06')
    expect(formatUsd(-10.862220886232308, true)).toBe('-$10.86')
  })

  it('stamps Central time', () => {
    const text = formatWhen('2026-12-17T09:14:49-06:00')
    expect(text).toContain('CT')
    expect(text).toMatch(/9:14/)
    expect(text).toMatch(/Dec/)
    expect(text).toMatch(/2026/)
  })

  it('parses the six SPY buy-and-hold rows out of the backtest report', () => {
    const rows = parseSpyReference(backtestReport())
    expect(rows).toHaveLength(6)
    expect(rows.find((row) => row.period === 'intraday' && row.split === 'full')?.totalReturn).toBe('-9.94%')
    expect(rows.find((row) => row.period === 'daily' && row.split === 'full')?.totalReturn).toBe('+601.39%')
    expect(rows.find((row) => row.period === 'daily' && row.split === 'full')?.cagr).toBe('+10.29%')
    expect(rows.find((row) => row.period === 'daily' && row.split === 'full')?.maxDrawdown).toBe('-55.19%')
  })

  it('sums the logged replay trades to the report total', () => {
    const stats = closedTradeStats(snapshot.db.trades)
    expect(stats.closed).toBe(5)
    expect(stats.wins).toBe(4)
    expect(formatUsd(stats.pnl, true)).toBe('+$246.06')
    expect(snapshot.db.trades.every((trade) => trade.mode === 'shadow-replay' && trade.status === 'simulated')).toBe(true)
  })

  it('places a negative bar to the left of zero', () => {
    const { zero, segment } = barScale([-0.1, 0.02])
    expect(zero).toBeGreaterThan(50)
    const loss = segment(-0.1)
    expect(loss.left).toBeLessThan(zero)
    expect(loss.left + loss.width).toBeCloseTo(zero, 5)
  })
})

describe('trading host rewrite', () => {
  it('serves the dashboard at the subdomain root and keeps /trading stable', () => {
    expect(tradingPathname('/')).toBe('/trading')
    expect(tradingPathname('/trading')).toBe('/trading')
    expect(tradingPathname('/trading/')).toBe('/trading')
    expect(tradingPathname('/learn')).toBe('/trading/learn')
    expect(tradingPathname('/trading/learn')).toBe('/trading/learn')
  })

  it('detects the trading host from the URL or the Host header', () => {
    expect(isTradingHost('trading.kingsharif.com', null)).toBe(true)
    expect(isTradingHost('localhost', 'trading.localhost:3460')).toBe(true)
    expect(isTradingHost('localhost', 'blog.localhost:3460')).toBe(false)
    expect(isTradingHost('kingsharif.com', 'kingsharif.com')).toBe(false)
    expect(isTradingHost('blog.kingsharif.com', 'blog.kingsharif.com')).toBe(false)
    expect(isTradingHost('ctroom.kingsharif.com', 'ctroom.kingsharif.com')).toBe(false)
  })
})
