import { useEffect, useState } from 'react'
import { useStore } from '../store'
import {
  APP_TODAY,
  afterClockOutRoute,
  clockStamp,
  describeDay,
  displayClock,
  dutyBetween,
  prettyDate,
  weekday,
} from '../data'

function monthLabel(key) {
  const [year, month] = key.split('-').map(Number)
  return new Date(year, month - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
}

export function ClockCard() {
  return <AttendanceClock />
}

function AttendanceClock() {
  const { therapist, bundle, clockIn, clockOut, go } = useStore()
  const today = (bundle.attendance || []).find((day) => day.date === APP_TODAY)
  const view = describeDay(today, therapist.shift)
  const stillIn = Boolean(today?.clockIn && !today.clockOut)
  const closed = Boolean(today?.clockOut)
  const [, end] = therapist.shift.split('–')
  const [now, setNow] = useState(clockStamp())

  useEffect(() => {
    const timer = setInterval(() => setNow(clockStamp()), 30000)
    return () => clearInterval(timer)
  }, [])

  const status = closed ? 'Clocked out' : stillIn ? 'Clocked in' : 'Not clocked in'
  const stamp = closed ? today.clockOut : stillIn ? today.clockIn : now
  const duty = stillIn ? dutyBetween(today.clockIn, now) : closed ? view.hours || dutyBetween(today.clockIn, today.clockOut) : '0h'

  function leaveShift() {
    const time = clockStamp()
    clockOut(time)
    go(afterClockOutRoute(bundle.belongings))
  }

  return (
    <>
      <article className="clock-hero">
        <p>{status}</p>
        <strong>{displayClock(stamp)}</strong>
        <span>{stillIn || closed ? 'Time kept automatically' : `Scheduled ${displayClock(therapist.shift.split('–')[0])}`}</span>
      </article>
      <dl className="clock-meta">
        <div>
          <dt>Expected closing time</dt>
          <dd>{displayClock(end)}</dd>
        </div>
        <div>
          <dt>Time on duty</dt>
          <dd>{duty}</dd>
        </div>
      </dl>
      {view.status === 'due' ? (
        <button type="button" className="home-btn primary" onClick={() => clockIn(clockStamp())}>
          Clock in
        </button>
      ) : null}
      {stillIn ? (
        <button type="button" className="home-btn primary" onClick={leaveShift}>
          Clock out
        </button>
      ) : null}
      {closed ? (
        <button type="button" className="home-btn primary" onClick={() => go('shift')}>
          View shift complete
        </button>
      ) : null}
    </>
  )
}

export default function Attendance() {
  const { therapist, bundle, go } = useStore()
  const records = bundle.attendance || []
  const months = [...new Set(records.map((day) => day.date.slice(0, 7)))].sort((a, b) => b.localeCompare(a))
  const [historyOpen, setHistoryOpen] = useState(false)
  const [month, setMonth] = useState(APP_TODAY.slice(0, 7))
  const activeMonth = months.includes(month) ? month : months[0] || ''
  const visible = records
    .filter((day) => day.date.startsWith(activeMonth))
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="staff-screen">
      <header className="staff-home-head">
        <h1>Attendance</h1>
        <p>Clock in at arrival and clock out when leaving</p>
      </header>
      <AttendanceClock />
      <button type="button" className="staff-link" onClick={() => go('belongings', { selectedIssueId: null })}>
        My belongings
      </button>
      <button type="button" className="staff-link" onClick={() => setHistoryOpen((open) => !open)}>
        {historyOpen ? 'Hide attendance history' : 'Attendance history'}
      </button>
      {historyOpen ? (
        <section className="home-block">
          <div className="notice-filters" role="tablist" aria-label="Attendance month">
            {months.slice(0, 2).map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={activeMonth === item}
                className={activeMonth === item ? 'on' : ''}
                onClick={() => setMonth(item)}
              >
                {monthLabel(item)}
              </button>
            ))}
          </div>
          <div className="update-feed">
            {visible.map((day) => {
              const view = describeDay(day, therapist.shift)
              const line = day.clockIn
                ? `${displayClock(day.clockIn)}${day.clockOut ? ` – ${displayClock(day.clockOut)}` : ''}`
                : day.kind === 'leave'
                  ? 'Leave'
                  : 'Did not attend'
              return (
                <article key={day.id} className="update-row">
                  <strong>{line}</strong>
                  <span>
                    {day.date === APP_TODAY ? 'Today' : weekday(day.date)} · {prettyDate(day.date)}
                    {view.hours ? ` · ${view.hours}` : ''}
                    {day.note ? ` · ${day.note}` : ''}
                  </span>
                </article>
              )
            })}
          </div>
        </section>
      ) : null}
    </div>
  )
}
