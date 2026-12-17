import { backtestReport, snapshot } from '@/lib/trading/snapshot'
import { closedTradeStats, formatUsd, formatWhen, parseSpyReference, splitLabel } from '@/lib/trading/format'
import { Badge, Table } from './ui'

export function Overview() {
  const { db } = snapshot
  const heartbeat = db.heartbeat
  const stats = closedTradeStats(db.trades)
  const modes = [...new Set(db.trades.map((trade) => trade.mode))]
  const replayOnly = modes.length > 0 && modes.every((mode) => mode.includes('replay'))
  const spyRows = parseSpyReference(backtestReport())

  return (
    <section id="overview">
      <h2>Overview</h2>
      <p className="sub">
        Status of this snapshot. The brokerage account is not on this page. No cash, buying power, positions, or orders are shown.
      </p>
      <div className="grid kpis">
        <div className="card kpi">
          <div className="label">Bot mode</div>
          <div className="value cap">{snapshot.mode}</div>
          <div className="note">
            {snapshot.mode === 'shadow'
              ? 'Logs trades it would take. Sends no orders.'
              : 'Mode recorded when this snapshot was written.'}
          </div>
        </div>
        <div className="card kpi">
          <div className="label">What this page is</div>
          <div className="value">Snapshot</div>
          <div className="note">The live log stays on the desktop. This page does not refresh it.</div>
        </div>
        <div className="card kpi">
          <div className="label">Last heartbeat</div>
          <div className="value small">{heartbeat ? formatWhen(heartbeat.at) : 'None'}</div>
          <div className="note">
            {heartbeat ? `Recorded mode: ${heartbeat.mode}. A heartbeat is a past run, not a live connection.` : 'No run recorded.'}
          </div>
        </div>
        <div className="card kpi">
          <div className="label">Logged replay P/L</div>
          <div className={`value ${stats.closed ? (stats.pnl > 0 ? 'pos' : stats.pnl < 0 ? 'neg' : '') : ''}`}>
            {stats.closed ? formatUsd(stats.pnl, true) : 'No trades'}
          </div>
          <div className="note">
            {stats.closed
              ? `${stats.closed} closed · ${stats.wins} wins · ${modes.join(', ')}${replayOnly ? ' (simulated)' : ''}`
              : 'Nothing logged in this snapshot.'}
          </div>
        </div>
      </div>

      <div className="grid two">
        <div className="card">
          <div className="panel-title">
            Snapshot log <Badge>read-only copy</Badge>
          </div>
          <dl className="kv">
            <dt>Backtest variant rows</dt>
            <dd>{db.counts.variants}</dd>
            <dt>Signals logged</dt>
            <dd>{db.counts.signals}</dd>
            <dt>Trades logged</dt>
            <dd>{db.counts.trades}</dd>
            <dt>Events</dt>
            <dd>{db.counts.events}</dd>
            <dt>Database last updated</dt>
            <dd>{formatWhen(db.db_modified)}</dd>
            <dt>Snapshot taken</dt>
            <dd>{formatWhen(snapshot.generated_at)}</dd>
          </dl>
        </div>
        <div className="card">
          <div className="panel-title">
            SPY buy and hold <Badge kind="sim">from the backtest report</Badge>
          </div>
          <p className="fine">
            These six rows are the report’s SPY reference, not a strategy. Intraday covers the short recent window. Daily covers 2007 through the snapshot date. Simulated market path, not a forecast.
          </p>
          {spyRows.length ? (
            <Table
              head={[
                { label: 'Period', left: true },
                { label: 'Split', left: true },
                { label: 'Dates', left: true },
                { label: 'Return' },
                { label: 'CAGR' },
                { label: 'Max DD' },
                { label: 'Sharpe' },
              ]}
            >
              {spyRows.map((row) => (
                <tr key={`${row.period}-${row.split}`}>
                  <td className="l">{row.period}</td>
                  <td className="l">{splitLabel(row.split)}</td>
                  <td className="l muted">
                    {row.start} → {row.end}
                  </td>
                  <td className={row.totalReturn.startsWith('-') ? 'neg' : 'pos'}>{row.totalReturn}</td>
                  <td className={row.cagr.startsWith('-') ? 'neg' : 'pos'}>{row.cagr}</td>
                  <td className="neg">{row.maxDrawdown}</td>
                  <td>{row.sharpe}</td>
                </tr>
              ))}
            </Table>
          ) : (
            <p className="muted">SPY reference block was not in the backtest report.</p>
          )}
        </div>
      </div>
    </section>
  )
}
