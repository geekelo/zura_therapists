import { useStore } from '../store'
import { APP_TODAY, displayClock, normalizeBelongings } from '../data'

export default function ShiftComplete() {
  const { bundle, go } = useStore()
  const today = (bundle.attendance || []).find((day) => day.date === APP_TODAY)
  const belongings = normalizeBelongings(bundle.belongings)
  const last = belongings.history[0]
  const opened = belongings.at || last?.signedInAt || ''
  const closed = belongings.signedOutAt || last?.signedOutAt || ''

  return (
    <div className="staff-screen">
      <header className="staff-home-head">
        <h1>Shift complete</h1>
        <p>Today is closed</p>
      </header>
      <section className="shift-done">
        <span className="shift-check" aria-hidden="true">
          ✓
        </span>
        <h2>Clocked out</h2>
        <p>You have completed today's shift.</p>
      </section>
      <dl className="clock-meta stacked">
        <div>
          <dt>Clock-in</dt>
          <dd>{today?.clockIn ? displayClock(today.clockIn) : '—'}</dd>
        </div>
        <div>
          <dt>Clock-out</dt>
          <dd>{today?.clockOut ? displayClock(today.clockOut) : '—'}</dd>
        </div>
        <div>
          <dt>Belongings</dt>
          <dd>
            {opened || closed
              ? `Opened ${opened ? displayClock(opened) : '—'} · Closed ${closed ? displayClock(closed) : '—'}`
              : 'None signed in'}
          </dd>
        </div>
      </dl>
      <button type="button" className="home-btn primary" onClick={() => go('posts')}>
        Return to timeline
      </button>
    </div>
  )
}
