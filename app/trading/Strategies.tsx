import { snapshot, strategyTitle } from '@/lib/trading/snapshot'
import {
  formatNum,
  formatParams,
  formatPct,
  formatPoints,
  formatPortion,
  formatProfitFactor,
  formatUsd,
  formatWinRate,
  holdDiff,
  profitFactorClass,
  signedClass,
  sortVariants,
  splitLabel,
} from '@/lib/trading/format'
import { Badge, Empty, ModeBadge, ReturnBars, Table } from './ui'
import type { Variant } from '@/lib/trading/types'

function WinCell({ variant, slow }: { variant: Variant; slow: boolean }) {
  if (slow) {
    return (
      <span className="muted" title="Win and loss per round trip are not recorded for the slower strategies">
        n/a
      </span>
    )
  }
  if (!variant.trades) return <>–</>
  return (
    <>
      {formatWinRate(variant.wins, variant.trades)}{' '}
      <span className="muted">
        ({variant.wins}/{variant.trades})
      </span>
    </>
  )
}

export function Strategies() {
  const strategies = snapshot.db.strategies
  if (!strategies.length) {
    return (
      <section id="strategies">
        <h2>Strategies and performance</h2>
        <Empty>No strategies in this snapshot.</Empty>
      </section>
    )
  }

  return (
    <section id="strategies">
      <h2>Strategies and performance</h2>
      <p className="sub">
        Every backtest variant, split into in-sample (first 70%), held-out (last 30%), and the full period. These are simulated backtests. The buy-and-hold column is the snapshot field <span className="mono">spy_buy_hold_return</span> over the same dates. On the daily strategies that number is SPY. On an intraday QQQ row it is QQQ’s own path, not SPY’s. SPY itself is the reference table in Overview. The full-period row is highlighted.
      </p>
      {strategies.map((strategy) => {
        const rows = sortVariants(strategy.variants)
        const full = rows.filter((row) => row.split === 'full')
        const notes = [...new Set(rows.map((row) => row.notes))]
        const sources = [...new Set(rows.map((row) => row.data_source))]
        const logged = strategy.logged
        const head: { label: string; left?: boolean }[] = [
          { label: 'Symbol', left: true },
          { label: 'Split', left: true },
          { label: 'Dates', left: true },
          { label: strategy.slow ? 'Orders' : 'Trades' },
          { label: 'Win rate' },
          { label: 'Return' },
          { label: 'CAGR' },
          { label: 'Max drawdown' },
          { label: 'Sharpe' },
        ]
        if (!strategy.slow) head.push({ label: 'Profit factor' })
        head.push({ label: 'Buy & hold' }, { label: 'Vs buy & hold' }, { label: 'Result', left: true })

        return (
          <article className="card strat" key={strategy.key} id={`strategy-${strategy.key}`}>
            <div className="strat-head">
              <div>
                <h3>{strategy.title}</h3>
                <p>{strategy.description}</p>
              </div>
              <div className="chips">
                <Badge>{strategy.kind}</Badge>
                {strategy.symbols.length ? <Badge>{strategy.symbols.join(', ')}</Badge> : null}
                <Badge kind="sim">Backtest: simulated</Badge>
              </div>
            </div>
            {!rows.length ? (
              <Empty>No backtest results logged for this strategy.</Empty>
            ) : (
              <div className="strat-body">
                <div>
                  <Table head={head}>
                    {rows.map((variant) => {
                      const diff = holdDiff(variant)
                      return (
                        <tr key={variant.id} className={variant.split === 'full' ? 'full' : undefined}>
                          <td className="l">{variant.symbol}</td>
                          <td className="l">{splitLabel(variant.split)}</td>
                          <td className="l muted">
                            {variant.start} → {variant.end}
                          </td>
                          <td>{variant.trades}</td>
                          <td>
                            <WinCell variant={variant} slow={strategy.slow} />
                          </td>
                          <td className={signedClass(variant.total_return)}>{formatPct(variant.total_return)}</td>
                          <td className={signedClass(variant.cagr)}>{formatPct(variant.cagr)}</td>
                          <td className={signedClass(variant.max_drawdown)}>{formatPct(variant.max_drawdown)}</td>
                          <td className={signedClass(variant.sharpe)}>{formatNum(variant.sharpe)}</td>
                          {!strategy.slow ? (
                            <td className={profitFactorClass(variant.profit_factor)}>
                              {formatProfitFactor(variant.profit_factor)}
                            </td>
                          ) : null}
                          <td className={signedClass(variant.spy_buy_hold_return)}>
                            {formatPct(variant.spy_buy_hold_return)}
                          </td>
                          <td className={signedClass(diff)}>{formatPoints(diff)}</td>
                          <td className="l">
                            <Badge kind="sim">Simulated backtest</Badge>
                          </td>
                        </tr>
                      )
                    })}
                  </Table>
                  <p className="fine">
                    Parameters: {formatParams(strategy.params)}
                    {sources.length ? ` · ${sources.join(' · ')}` : ''}
                    {notes.length ? ` · ${notes.join(' · ')}` : ''}
                  </p>
                </div>
                <div className="card inset compare">
                  <div>
                    <div className="panel-title">Full-period return vs buy and hold</div>
                    <ReturnBars rows={full} />
                  </div>
                  <div className="loggedbox">
                    <div className="t">Shadow / replay trades logged</div>
                    {logged.trades ? (
                      <>
                        <div>
                          <b>{logged.trades}</b> {logged.trades === 1 ? 'trade' : 'trades'} · {logged.wins}/{logged.closed} wins ·{' '}
                          <span className={signedClass(logged.pnl)}>{formatUsd(logged.pnl, true)}</span>
                        </div>
                        <div className="chips tight">
                          {logged.modes.map((mode) => (
                            <ModeBadge key={mode} mode={mode} />
                          ))}
                        </div>
                        {full.some((row) => row.exposure > 0) ? (
                          <p className="fine">
                            Time in the market on the full split:{' '}
                            {full.map((row) => `${row.symbol} ${formatPortion(row.exposure)}`).join(' · ')}. Simulated.
                          </p>
                        ) : null}
                      </>
                    ) : (
                      <div className="muted">
                        No shadow or replay trades logged
                        {logged.signals
                          ? ` · ${logged.signals} ${logged.signals === 1 ? 'signal' : 'signals'} logged`
                          : ''}
                        . {strategyTitle(strategy.key)} still has simulated backtests above.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </article>
        )
      })}
    </section>
  )
}
