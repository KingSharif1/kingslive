import { backtestReport, mustVariant, snapshot, strategyByKey } from '@/lib/trading/snapshot'
import {
  closedTradeStats,
  formatNum,
  formatPct,
  formatPoints,
  formatPortion,
  formatPrice,
  formatProfitFactor,
  formatUsd,
  formatWinRate,
  holdDiff,
  parseParams,
  parseSpyReference,
  signedClass,
} from '@/lib/trading/format'

function numParam(params: Record<string, unknown>, key: string): number | null {
  const value = params[key]
  return typeof value === 'number' ? value : null
}

function textParam(params: Record<string, unknown>, key: string): string | null {
  const value = params[key]
  return typeof value === 'string' ? value : null
}

export function Learn() {
  const orb = strategyByKey('orb')
  const vwap = strategyByKey('vwap_pullback')
  const ma = strategyByKey('ma_momentum')
  const trend = strategyByKey('trend_filter')
  const monthly = strategyByKey('monthly_momentum')

  const orbParams = parseParams(orb.params)
  const vwapParams = parseParams(vwap.params)
  const maParams = parseParams(ma.params)
  const trendParams = parseParams(trend.params)
  const monthParams = parseParams(monthly.params)

  const orbSpyFull = mustVariant('orb', 'SPY', 'full')
  const orbSpyIn = mustVariant('orb', 'SPY', 'in_sample')
  const orbSpyOut = mustVariant('orb', 'SPY', 'held_out')
  const orbQqqOut = mustVariant('orb', 'QQQ', 'held_out')
  const orbQqqFull = mustVariant('orb', 'QQQ', 'full')
  const vwapSpyFull = mustVariant('vwap_pullback', 'SPY', 'full')
  const maSpyFull = mustVariant('ma_momentum', 'SPY', 'full')
  const trendSpyFull = mustVariant('trend_filter', 'SPY', 'full')
  const trendQqqFull = mustVariant('trend_filter', 'QQQ', 'full')
  const monthFull = mustVariant('monthly_momentum', 'basket', 'full')

  const stats = closedTradeStats(snapshot.db.trades)
  const loss = snapshot.db.trades.find((trade) => (trade.pnl ?? 0) < 0)
  const targets = snapshot.db.signals.filter((signal) => signal.mode === 'shadow-daily')
  const report = backtestReport()
  const riskLine = report.split('\n').find((line) => line.startsWith('Risk:')) ?? ''
  const spyDailyFull = parseSpyReference(report).find((row) => row.period === 'daily' && row.split === 'full')
  const morning = snapshot.reports.find((item) => item.name === 'daily-2026-12-17.txt')
  const morningQuiet =
    morning?.text.includes('Signals logged today: 0') && morning.text.includes('Trades today: 0')

  const rangeMinutes = numParam(orbParams, 'range_minutes')
  const barMinutes = numParam(orbParams, 'bar_minutes')
  const volumeMult = numParam(orbParams, 'volume_mult')
  const orbTarget = numParam(orbParams, 'target_r')
  const lastEntry = textParam(orbParams, 'last_entry')
  const stopMode = textParam(orbParams, 'stop_mode')

  return (
    <section id="learn">
      <h2>Learn</h2>
      <p className="sub">
        A reading guide for the tables above. The numbers are this snapshot’s numbers. The words are here so the tables are usable. This is practice in reading a test. It is not a recommendation to trade, and it is not a forecast.
      </p>

      <div className="card lesson-hero">
        <h3>Start here</h3>
        <p>
          This page is a copy of the desktop dashboard, taken {snapshot.generated_at.slice(0, 10)} with the bot in <b>{snapshot.mode}</b> mode. The desktop copy can refresh from a local database. This page cannot. Nothing you read here placed an order, and nothing on this page will place one.
        </p>
        <p>
          Two kinds of results are mixed on purpose, and they are not the same thing. The strategy tables are <b>backtests</b>: the rules run on old prices, with a simulated fill. The five trades and most of the signals are a <b>shadow replay</b> of one session, also simulated. The daily report’s total for that replay is the same set of trades, {formatUsd(stats.pnl, true)} across {stats.closed} closed trades and {stats.wins} wins.
        </p>
        <p>
          A result can be real as a record and still be a bad reason to risk money. The intraday tests use about the last 60 days of free 5-minute data. The report calls that a smoke test. Treat it that way.
        </p>
      </div>

      <div className="card lesson">
        <h3>Backtest, shadow, paper, and live</h3>
        <p>These words describe how close a run is to sending an order. This snapshot only contains the first two.</p>
        <div className="grid modes">
          <article>
            <h4>Backtest</h4>
            <p>
              Old bars, fixed rules, a simulated account. {snapshot.db.counts.variants} variant rows. Intraday notes say “next-bar fills; costs per side 1.5 bp”. The signal happens on one bar. The pretend fill is the next bar, so the test does not trade the exact price that triggered it. 1.5 basis points is 0.015% of price per side. The report splits that into 0.5 for half the spread and 1.0 for slippage. A round trip pays it twice. Small, and already inside the returns below.
            </p>
          </article>
          <article>
            <h4>Shadow</h4>
            <p>
              The bot watches prices and writes down what it would have done. It sends no order. The heartbeat on this page is shadow. Two subtypes show up in the log. <b>shadow-replay</b> walks through a past session. All {stats.closed} trades are that, and each status is simulated. <b>shadow-daily</b> is the slower book: {targets.length} buy signals, each decided “no keys: target only”. A target was logged. No trade row was opened.
            </p>
          </article>
          <article>
            <h4>Paper</h4>
            <p>
              A practice account at a broker. The money is fake. The order path is real enough to reject a bad order. This snapshot has no paper fills. One warning says the runner did not start because paper keys were missing. The keys are not on this page, and neither is the practice account.
            </p>
          </article>
          <article>
            <h4>Live</h4>
            <p>
              Real orders and real losses. Nothing in this snapshot is live. The activity line “runner started (live data)” means the prices were current that morning. {morningQuiet ? 'The daily report for that date lists 0 signals and 0 trades.' : 'Read that morning’s daily report for the counts.'} Current data in shadow mode is not a live account.
            </p>
          </article>
        </div>
      </div>

      <div className="card lesson">
        <h3>In-sample, held-out, and full</h3>
        <p>
          Each test is cut the same way. The report says the first 70% of the period is in-sample, the last 30% is held out, and parameters were fixed in advance rather than tuned to the winners. Full is both pieces together.
        </p>
        <p>
          In-sample is the stretch you already looked at while writing the rule down. Held-out is the later stretch you use as a check. If they disagree, the full row is a blend. It is not a confirmation.
        </p>
        <p>
          Opening Range Breakout on SPY is the clean example. In-sample, {orbSpyIn.start} to {orbSpyIn.end}: {orbSpyIn.trades} trades, win rate {formatWinRate(orbSpyIn.wins, orbSpyIn.trades)} ({orbSpyIn.wins}/{orbSpyIn.trades}), return <span className={signedClass(orbSpyIn.total_return)}>{formatPct(orbSpyIn.total_return)}</span>, Sharpe {formatNum(orbSpyIn.sharpe)}, profit factor {formatProfitFactor(orbSpyIn.profit_factor)}. Held-out, {orbSpyOut.start} to {orbSpyOut.end}: only {orbSpyOut.trades} trades, return <span className={signedClass(orbSpyOut.total_return)}>{formatPct(orbSpyOut.total_return)}</span>, Sharpe {formatNum(orbSpyOut.sharpe)}. The later slice improved. It is also four trades. Full blends them into <span className={signedClass(orbSpyFull.total_return)}>{formatPct(orbSpyFull.total_return)}</span> over {orbSpyFull.trades} trades.
        </p>
        <p>
          Held-out Sharpe of {formatNum(orbQqqOut.sharpe)} on QQQ Opening Range Breakout is the same trap from the other side. That slice is {orbQqqOut.wins}/{orbQqqOut.trades} wins, profit factor {formatProfitFactor(orbQqqOut.profit_factor)}, max drawdown {formatPct(orbQqqOut.max_drawdown)}. Profit factor is infinite when there is no losing trade. Four wins and a zero drawdown are a streak. They are not a property of the rule.
        </p>
      </div>

      <div className="card lesson-hero" id="read-a-row">
        <h3>Read one row</h3>
        <p>
          Opening Range Breakout, SPY, full period, {orbSpyFull.start} to {orbSpyFull.end}. Simulated backtest. Use the same questions on every other row.
        </p>
        <div className="anno-grid">
          <div className="anno">
            <div className="anno-k">Trades</div>
            <div className="anno-v">{orbSpyFull.trades}</div>
            <p>Enough to compute a win rate. Not enough to trust one.</p>
          </div>
          <div className="anno">
            <div className="anno-k">Win rate</div>
            <div className="anno-v">
              {formatWinRate(orbSpyFull.wins, orbSpyFull.trades)}{' '}
              <span className="muted">
                ({orbSpyFull.wins}/{orbSpyFull.trades})
              </span>
            </div>
            <p>Wins divided by trades. A high win rate can still lose money if the losses are larger.</p>
          </div>
          <div className="anno">
            <div className="anno-k">Return</div>
            <div className={`anno-v ${signedClass(orbSpyFull.total_return)}`}>{formatPct(orbSpyFull.total_return)}</div>
            <p>Change in the simulated account over this whole window. Not a yearly number.</p>
          </div>
          <div className="anno">
            <div className="anno-k">CAGR</div>
            <div className={`anno-v ${signedClass(orbSpyFull.cagr)}`}>{formatPct(orbSpyFull.cagr)}</div>
            <p>That return, restated as a yearly pace. On a short window it exaggerates. See the held-out note below.</p>
          </div>
          <div className="anno">
            <div className="anno-k">Max drawdown</div>
            <div className={`anno-v ${signedClass(orbSpyFull.max_drawdown)}`}>{formatPct(orbSpyFull.max_drawdown)}</div>
            <p>Worst peak-to-trough drop inside the test. The path’s pain, not the ending profit.</p>
          </div>
          <div className="anno">
            <div className="anno-k">Sharpe</div>
            <div className={`anno-v ${signedClass(orbSpyFull.sharpe)}`}>{formatNum(orbSpyFull.sharpe)}</div>
            <p>Return relative to how jagged the path was. Negative means the jaggedness came with a loss. A huge Sharpe on a handful of trades is not stability.</p>
          </div>
          <div className="anno">
            <div className="anno-k">Profit factor</div>
            <div className="anno-v">{formatProfitFactor(orbSpyFull.profit_factor)}</div>
            <p>Gross winning trades divided by gross losing trades. Under 1, losses were larger in total. Over 1, winners were. Infinite means there was no loss to divide by.</p>
          </div>
          <div className="anno">
            <div className="anno-k">Buy and hold</div>
            <div className={`anno-v ${signedClass(orbSpyFull.spy_buy_hold_return)}`}>{formatPct(orbSpyFull.spy_buy_hold_return)}</div>
            <p>SPY, same dates, no rule. Doing nothing but holding. The comparison that keeps a small win honest.</p>
          </div>
          <div className="anno">
            <div className="anno-k">Vs buy and hold</div>
            <div className={`anno-v ${signedClass(holdDiff(orbSpyFull))}`}>{formatPoints(holdDiff(orbSpyFull))}</div>
            <p>Strategy return minus buy-and-hold. A lead here can be “lost less,” which is not the same as “made money.”</p>
          </div>
          <div className="anno">
            <div className="anno-k">Time in market</div>
            <div className="anno-v">{formatPortion(orbSpyFull.exposure)}</div>
            <p>Share of the window the simulated account was actually invested. The rest was cash, by the rule.</p>
          </div>
        </div>
        <p>
          Put together: the simulated account finished <span className={signedClass(orbSpyFull.total_return)}>{formatPct(orbSpyFull.total_return)}</span> while SPY finished <span className={signedClass(orbSpyFull.spy_buy_hold_return)}>{formatPct(orbSpyFull.spy_buy_hold_return)}</span>, and the test was invested about {formatPortion(orbSpyFull.exposure)} of the time. Most of the {formatPoints(holdDiff(orbSpyFull))} gap is sitting out a decline, not a large gain. The account was up less than 1%.
        </p>
        <p>
          CAGR needs the same skepticism on the short slice. Held-out return is {formatPct(orbSpyOut.total_return)} and the annualized CAGR is {formatPct(orbSpyOut.cagr)}. The test did not earn {formatPct(orbSpyOut.cagr)}. It earned {formatPct(orbSpyOut.total_return)} between {orbSpyOut.start} and {orbSpyOut.end}, and the formula stretched that pace to a year. On the long daily tests, CAGR is the more useful of the two, because the window is years. On the intraday tests, read return first.
        </p>
      </div>

      <div className="card lesson">
        <h3>The five rules, in plain language</h3>
        <div className="stack">
          <article>
            <h4>Opening Range Breakout</h4>
            <p>
              {rangeMinutes !== null && barMinutes !== null
                ? `Wait through the first ${rangeMinutes} minutes, measured on ${barMinutes}-minute bars. That stretch sets a high and a low. `
                : null}
              {volumeMult !== null
                ? `Buy only if price later closes above that high and volume is at least ${volumeMult} times the recent average. `
                : null}
              {stopMode === 'mid' ? 'The stop is the middle of the opening range. ' : null}
              {orbTarget !== null ? `The target is ${orbTarget}R, twice the distance from the entry to the stop if R is 1. ` : null}
              {lastEntry ? `No new entry after ${lastEntry}. ` : null}
              Symbols in this test: {orb.symbols.join(' and ')}. The idea is that a strong open sometimes continues. It also fails when the break is a fake and price falls back into the range. That is what the stop is for.
            </p>
            <p>
              Full period, both symbols were positive and both buy-and-hold paths were negative: SPY {formatPct(orbSpyFull.total_return)} against {formatPct(orbSpyFull.spy_buy_hold_return)}, QQQ {formatPct(orbQqqFull.total_return)} against {formatPct(orbQqqFull.spy_buy_hold_return)}. QQQ’s comparison figure is QQQ, not SPY. SPY’s own full-window return in the reference table is the SPY number, {formatPct(orbSpyFull.spy_buy_hold_return)}. In-sample SPY was negative, as above. Read the lead as a short, mostly-in-cash smoke test.
            </p>
          </article>
          <article>
            <h4>VWAP Pullback</h4>
            <p>
              VWAP is the day’s average price, weighted by volume. Traders use it as a line the market has actually traded around, not as a prediction.
              {numParam(vwapParams, 'slope_bars') !== null
                ? ` This rule wants that line rising over ${numParam(vwapParams, 'slope_bars')} bars, then a dip that touches it`
                : ' This rule wants an uptrend, then a dip that touches VWAP'}
              {numParam(vwapParams, 'touch_tol') !== null
                ? ` (within ${formatPortion(numParam(vwapParams, 'touch_tol') as number, 2)})`
                : ''}
              {' '}
              and a close back above it.
              {numParam(vwapParams, 'stop_pct') !== null
                ? ` The stop is ${formatPortion(numParam(vwapParams, 'stop_pct') as number, 1)} below the entry.`
                : ''}
              {numParam(vwapParams, 'target_r') !== null ? ` The target is ${numParam(vwapParams, 'target_r')}R.` : ''}
              {textParam(vwapParams, 'first_entry') && textParam(vwapParams, 'last_entry')
                ? ` Entries are allowed from ${textParam(vwapParams, 'first_entry')} to ${textParam(vwapParams, 'last_entry')}.`
                : ''}
              {' '}
              The idea is to buy a dip during an up day instead of chasing the high of the break.
            </p>
            <p>
              On the full intraday window it lost money. SPY return {formatPct(vwapSpyFull.total_return)}, win rate {formatWinRate(vwapSpyFull.wins, vwapSpyFull.trades)} ({vwapSpyFull.wins}/{vwapSpyFull.trades}), profit factor {formatProfitFactor(vwapSpyFull.profit_factor)}, against buy-and-hold {formatPct(vwapSpyFull.spy_buy_hold_return)}. Losing less than SPY is still a loss. Profit factor under 1 says the losers outweighed the winners.
            </p>
          </article>
          <article>
            <h4>Moving-Average Momentum</h4>
            <p>
              Two exponential moving averages
              {numParam(maParams, 'fast') !== null && numParam(maParams, 'slow') !== null
                ? `, ${numParam(maParams, 'fast')} bars and ${numParam(maParams, 'slow')} bars`
                : ''}
              . Buy when the fast one crosses above the slow one.
              {textParam(maParams, 'first_entry') && textParam(maParams, 'last_entry')
                ? ` Entries from ${textParam(maParams, 'first_entry')} to ${textParam(maParams, 'last_entry')}.`
                : ''}
              {numParam(maParams, 'stop_pct') !== null
                ? ` Stop ${formatPortion(numParam(maParams, 'stop_pct') as number, 1)} below entry.`
                : ''}
              {maParams.target_r === null ? ' No profit target is set, so a replay trade can stay open until the session ends.' : ''}
              {' '}
              A cross is a trend rule. In a choppy hour the averages cross back and forth and the rule takes a lot of small losses. That is visible in the win rate.
            </p>
            <p>
              SPY full: return {formatPct(maSpyFull.total_return)}, win rate {formatWinRate(maSpyFull.wins, maSpyFull.trades)} ({maSpyFull.wins}/{maSpyFull.trades}), profit factor {formatProfitFactor(maSpyFull.profit_factor)}, max drawdown {formatPct(maSpyFull.max_drawdown)}, against buy-and-hold {formatPct(maSpyFull.spy_buy_hold_return)}. Same shape as the VWAP test: a loss, smaller than holding SPY through this particular decline.
            </p>
          </article>
          <article>
            <h4>Daily Trend Filter</h4>
            <p>
              {numParam(trendParams, 'sma') !== null
                ? `Once a day, if the ETF closes above its ${numParam(trendParams, 'sma')}-day average, hold it. If it closes below, hold cash.`
                : trend.description}
              {' '}
              Symbols: {trend.symbols.join(' and ')}. Dates run from {trendSpyFull.start} to {trendSpyFull.end}. Fills use the next day’s open, not the same close that made the decision. Win rate is blank because these rows count orders along the way, not round trips with a win and a loss. The return, CAGR, drawdown, and Sharpe are the figures that describe the path.
            </p>
            <p>
              SPY full: return {formatPct(trendSpyFull.total_return)}, CAGR {formatPct(trendSpyFull.cagr)}, max drawdown {formatPct(trendSpyFull.max_drawdown)}, Sharpe {formatNum(trendSpyFull.sharpe)}, in the market {formatPortion(trendSpyFull.exposure)}. SPY buy-and-hold over the same dates: {formatPct(trendSpyFull.spy_buy_hold_return)}. {spyDailyFull ? `The report’s SPY line for that full daily window also lists CAGR ${spyDailyFull.cagr} and max drawdown ${spyDailyFull.maxDrawdown}.` : 'The SPY reference table lists that window’s CAGR and drawdown.'} Holding SPY the whole time made more money and took a deeper worst drop. The filter was in cash part of the time and cut that drop. It did not beat buy-and-hold. QQQ’s own full return under the same filter was {formatPct(trendQqqFull.total_return)} with a max drawdown of {formatPct(trendQqqFull.max_drawdown)}, still compared with SPY’s {formatPct(trendQqqFull.spy_buy_hold_return)}, not with a QQQ buy-and-hold figure.
            </p>
          </article>
          <article>
            <h4>Monthly Momentum</h4>
            <p>
              Once a month, rank an ETF basket by the return over the lookback, then hold the leaders.
              {numParam(monthParams, 'lookback') !== null
                ? ` Lookback is ${numParam(monthParams, 'lookback')} trading days, about a year.`
                : ''}
              {numParam(monthParams, 'skip') !== null
                ? ` The most recent ${numParam(monthParams, 'skip')} sessions are skipped, so the rule does not chase the last month.`
                : ''}
              {numParam(monthParams, 'top_n') !== null
                ? ` It holds the top ${numParam(monthParams, 'top_n')}.`
                : ''}
              {' '}
              The logged signals on this snapshot are the illustration: {targets.map((signal) => signal.symbol).join(', ')}
              {targets.length
                ? `, each with reason “${targets[0].reason}” and decision “${targets[0].decision}”.`
                : '.'}{' '}
              A one-third weight is an equal split across three names. No trade was opened. The stored win count and profit factor are 0, so the table shows win rate as n/a and leaves profit factor off. This log does not score those rebalance orders as wins or losses. Read return, CAGR, drawdown, and Sharpe.
            </p>
            <p>
              Full window, {monthFull.start} to {monthFull.end}: return {formatPct(monthFull.total_return)}, CAGR {formatPct(monthFull.cagr)}, max drawdown {formatPct(monthFull.max_drawdown)}, Sharpe {formatNum(monthFull.sharpe)}, in the market {formatPortion(monthFull.exposure)}, against SPY buy-and-hold {formatPct(monthFull.spy_buy_hold_return)}. Same lesson as the trend filter, on a basket instead of one ETF: a large simulated gain that still trailed holding SPY, {spyDailyFull ? `with a smaller worst drop than the report’s ${spyDailyFull.maxDrawdown} SPY drawdown` : 'with a smaller worst drop than SPY’s full-window drawdown in the reference table'}. Trailing a simple hold is a result, not a rounding error.
            </p>
          </article>
        </div>
      </div>

      <div className="card lesson">
        <h3>The replay session is one afternoon</h3>
        <p>
          The {stats.closed} logged trades are all mode shadow-replay and status simulated. They are not five separate days and they are not a track record. {stats.wins} of them made money. The losing one
          {loss
            ? ` is ${strategyByKey(loss.strategy).title} on ${loss.symbol}, entry ${formatPrice(loss.entry_price)}, exit ${formatPrice(loss.exit_price)}, P/L ${formatUsd(loss.pnl, true)}, reason “${loss.exit_reason}”.`
            : ' is marked in the trades table.'}{' '}
          Adding the five simulated results gives {formatUsd(stats.pnl, true)}. That matches the daily report’s shadow-replay total. It is a paper trail of a replay, useful for checking that the bot logged what the rules describe. It is not evidence the next session will look like this one.
        </p>
        <p>
          Replay quantities in the table are {snapshot.db.trades.map((trade) => trade.qty).filter((qty, index, list) => list.indexOf(qty) === index).join(' and ')} shares. The backtest’s 1% risk rule is described below. These rows do not include a field that shows the share count was computed from that rule, so don’t treat the quantities as proof of the sizing formula.
        </p>
      </div>

      <div className="card lesson" id="risk">
        <h3>Risk limits</h3>
        <p>
          The bot is described as running with four limits. The backtest report records them on one line{riskLine ? ': ' : '.'}
          {riskLine ? <span className="quote">{riskLine}</span> : null}
          {' '}
          Read the daily cap as three trades per strategy per day, which is the operating rule, so one strategy cannot keep entering all afternoon. “Equity” in that sentence is the simulated account inside the test. The report’s starting size for the backtest is $10,000. That is not a brokerage balance, and this page does not show one.
        </p>
        <div className="grid modes">
          <article>
            <h4>1% risk per trade</h4>
            <p>
              If the stop is hit, the loss should be about 1% of that simulated account. On a $10,000 test size, that is about $100 of loss at the stop, not $100 of stock. If the stop is $1 away, the test can hold about 100 shares. If the stop is $5 away, about 20 shares. The dollar risk stays near 1%. The share count changes with the stop distance.
            </p>
          </article>
          <article>
            <h4>3 trades a day, per strategy</h4>
            <p>
              After three entries, that strategy is done for the day even if a fourth setup appears. The cap is there so a chatty rule cannot turn one noisy afternoon into a long list of costs.
            </p>
          </article>
          <article>
            <h4>2% daily loss limit</h4>
            <p>
              If the simulated day is down about 2%, stop taking new risk that day. A limit does not erase the loss. It stops the bot from trying to trade its way out of it before the close.
            </p>
          </article>
          <article>
            <h4>No leverage</h4>
            <p>
              The book stays within the cash behind it. The test does not borrow to make the position larger than the account. A 1% risk on an unlevered account cannot become a 1% risk on twice the account.
            </p>
          </article>
        </div>
        <p>
          Limits change how bad a wrong day can get. They do not make a rule profitable. VWAP’s full-period loss happened inside a test that already used these limits.
        </p>
      </div>

      <div className="card lesson">
        <h3>What this snapshot does not say</h3>
        <ul>
          <li>It does not say the next month will resemble September–December 2026, or 2007–2026.</li>
          <li>It does not say a lead over buy-and-hold is spendable profit. Check the return itself, and how much of the window was cash.</li>
          <li>It does not say a high Sharpe or an infinite profit factor on four trades will repeat.</li>
          <li>It does not say the slower strategies “won” because the ending number is large. Both trailed SPY buy-and-hold on the full daily window, which is the comparison the report asks you to make.</li>
          <li>It does not say shadow, paper, and live will match. Fills, rejected orders, and skipped signals show up only when an order path exists. This log mostly does not have one.</li>
        </ul>
        <p>
          Nothing here is a suggestion to buy or sell SPY, QQQ, IWM, EEM, or anything else. Past simulated results do not predict future results. A rule that lined up on these dates can lose on the next ones.
        </p>
      </div>
    </section>
  )
}
