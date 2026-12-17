import { describe, expect, it } from 'vitest'
import { snapshot } from './snapshot'

describe('public trading snapshot', () => {
  it('keeps the five strategies, three splits, and the logged counts', () => {
    expect(snapshot.mode).toBe('shadow')
    expect(snapshot.db.strategies.map((strategy) => strategy.key)).toEqual([
      'orb',
      'vwap_pullback',
      'ma_momentum',
      'trend_filter',
      'monthly_momentum',
    ])
    for (const strategy of snapshot.db.strategies) {
      const splits = new Set(strategy.variants.map((variant) => variant.split))
      expect(splits).toEqual(new Set(['in_sample', 'held_out', 'full']))
    }
    expect(snapshot.db.counts).toEqual({ variants: 27, signals: 13, trades: 5, events: 5 })
    expect(snapshot.reports.map((report) => report.name)).toEqual([
      'daily-2026-12-17.txt',
      'daily-2026-12-16.txt',
      'backtest-summary.txt',
    ])
  })

  it('does not carry an account, order ids, or credentials', () => {
    const blob = JSON.stringify(snapshot)
    expect(blob).not.toMatch(/buying_power|broker_order_id|APCA|api_key|secret/i)
    expect(blob).not.toContain('"account"')
    expect(snapshot.db.trades.every((trade) => !('broker_order_id' in trade))).toBe(true)
  })
})
