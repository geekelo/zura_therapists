import { useState } from 'react'
import { useStore } from '../store'
import {
  APP_TODAY,
  clockStamp,
  describeDay,
  displayClock,
  displayShift,
  greeting,
  homeDate,
  minutesOf,
  taskStart,
} from '../data'

const HOME_PLACE = 'Port Harcourt'
const BELONGING_ITEMS = ['Phone', 'Bag', 'Keys']

function dueBeforeNoon(task) {
  const start = taskStart(task)
  return start && minutesOf(start) < 12 * 60
}

export default function Today() {
  const { therapist, bundle, clockIn, clockOut, go, signBelongings, returnBelongings } = useStore()
  const today = (bundle.attendance || []).find((day) => day.date === APP_TODAY)
  const view = describeDay(today, therapist.shift)
  const stillIn = Boolean(today?.clockIn && !today.clockOut)
  const closed = Boolean(today?.clockOut)
  const todayTasks = bundle.tasks.filter((task) => task.date === APP_TODAY && task.status !== 'done')
  const dueSoon = todayTasks.filter(dueBeforeNoon)
  const belongings = bundle.belongings || { signedIn: false, items: [], at: '' }
  const [belongingsOpen, setBelongingsOpen] = useState(false)
  const [picked, setPicked] = useState(['Phone', 'Bag'])

  const statusLabel = closed
    ? 'Shift closed'
    : stillIn
      ? view.late
        ? 'Clocked in late'
        : 'Clocked in'
      : 'Not clocked in'

  const scheduleLine = closed
    ? `${displayClock(today.clockIn)} – ${displayClock(today.clockOut)}`
    : stillIn
      ? `On the floor since ${displayClock(today.clockIn)}`
      : `Scheduled ${displayShift(therapist.shift)}`

  function toggleItem(item) {
    setPicked((current) => (current.includes(item) ? current.filter((entry) => entry !== item) : [...current, item]))
  }

  function submitBelongings(event) {
    event.preventDefault()
    signBelongings(picked, clockStamp())
    setBelongingsOpen(false)
  }

  return (
    <div className="staff-home">
      <header className="staff-home-head">
        <h1>Home</h1>
        <p>{HOME_PLACE}</p>
      </header>

      <section className="greet-card">
        <p className="greet-hello">{greeting(therapist.first)}</p>
        <h2>Ready for your shift?</h2>
        <p className="greet-date">{homeDate(APP_TODAY)}</p>
      </section>

      <section className="home-block">
        <p className="home-label">Your shift</p>
        <article className="shift-card">
          <strong>{statusLabel}</strong>
          <span>{scheduleLine}</span>
        </article>
        {view.status === 'due' ? (
          <button type="button" className="home-btn primary" onClick={() => clockIn(clockStamp())}>
            Clock In
          </button>
        ) : null}
        {stillIn ? (
          <button type="button" className="home-btn primary" onClick={() => clockOut(clockStamp())}>
            Clock Out
          </button>
        ) : null}
        {closed ? (
          <button type="button" className="home-btn primary" disabled>
            Shift closed
          </button>
        ) : null}
        {belongings.signedIn ? (
          <button type="button" className="home-btn secondary" onClick={() => returnBelongings()}>
            Return belongings
          </button>
        ) : (
          <button type="button" className="home-btn secondary" onClick={() => setBelongingsOpen(true)}>
            Sign in belongings
          </button>
        )}
        {belongings.signedIn ? (
          <p className="home-note">
            {belongings.items.join(', ')} signed in
            {belongings.at ? ` at ${displayClock(belongings.at)}` : ''}.
          </p>
        ) : null}
      </section>

      <section className="home-block">
        <p className="home-label">Today</p>
        <article className="today-card">
          <div>
            <strong>
              {todayTasks.length} assigned task{todayTasks.length === 1 ? '' : 's'}
            </strong>
            <span>
              {dueSoon.length} due before 12 PM
            </span>
          </div>
          <button type="button" className="today-view" onClick={() => go('tasks')}>
            View
          </button>
        </article>
      </section>

      <nav className="home-links" aria-label="More on the floor">
        <button type="button" onClick={() => go('posts')}>
          Timeline
        </button>
        <button type="button" onClick={() => go('chat')}>
          Chat
        </button>
        <button type="button" onClick={() => go('announcements')}>
          Announcements
        </button>
        <button type="button" onClick={() => go('notifications')}>
          Notifications
        </button>
        <button type="button" onClick={() => go('attendance')}>
          Attendance
        </button>
      </nav>

      {belongingsOpen ? (
        <div className="belongings-sheet" onClick={() => setBelongingsOpen(false)}>
          <form
            className="belongings-panel"
            onClick={(event) => event.stopPropagation()}
            onSubmit={submitBelongings}
          >
            <div className="belongings-head">
              <strong>Sign in belongings</strong>
              <button type="button" className="btn ghost small" onClick={() => setBelongingsOpen(false)}>
                Close
              </button>
            </div>
            <p>Leave personal items at the staff door before you step onto the floor.</p>
            <div className="belongings-list">
              {BELONGING_ITEMS.map((item) => (
                <label key={item} className="check">
                  <input
                    type="checkbox"
                    checked={picked.includes(item)}
                    onChange={() => toggleItem(item)}
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>
            <button type="submit" className="home-btn primary" disabled={!picked.length}>
              Sign in
            </button>
          </form>
        </div>
      ) : null}
    </div>
  )
}
