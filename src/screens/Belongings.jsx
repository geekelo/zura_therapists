import { useMemo, useState } from 'react'
import { useStore } from '../store'
import { APP_TODAY, clockStamp, displayClock, normalizeBelonging, normalizeBelongings } from '../data'

const CATEGORIES = ['Personal', 'Device', 'Other']

function itemLabel(item) {
  return `${item.name}`
}

export default function Belongings({ mode = 'manage' }) {
  const { bundle, go, signBelongings, returnBelongings } = useStore()
  const belongings = normalizeBelongings(bundle.belongings)
  const endShift = mode === 'endshift'
  const [tab, setTab] = useState(endShift || belongings.signedIn ? 'out' : 'in')
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Personal')
  const [quantity, setQuantity] = useState('1')
  const [draft, setDraft] = useState([])
  const [picked, setPicked] = useState(() => belongings.items.map((item) => item.name))
  const [historyOpen, setHistoryOpen] = useState(false)

  const signedItems = belongings.items
  const allCollected = signedItems.length > 0 && signedItems.every((item) => picked.includes(item.name))

  const history = belongings.history || []

  const todayLine = useMemo(() => {
    if (belongings.signedIn && belongings.at) return `Signed in at ${displayClock(belongings.at)}`
    if (belongings.signedOutAt) return `Signed out at ${displayClock(belongings.signedOutAt)}`
    return belongings.locker
  }, [belongings])

  function addItem(event) {
    event.preventDefault()
    const item = normalizeBelonging({ name, category, quantity })
    if (!item) return
    setDraft((current) => [...current.filter((entry) => entry.name !== item.name), item])
    setName('')
    setQuantity('1')
  }

  function confirmSignIn() {
    signBelongings(draft, clockStamp())
    setPicked(draft.map((item) => item.name))
    setDraft([])
    setTab('out')
  }

  function confirmSignOut() {
    if (!allCollected) return
    returnBelongings(clockStamp())
    const today = (bundle.attendance || []).find((day) => day.date === APP_TODAY)
    if (endShift || today?.clockOut) go('shift')
    else setTab('in')
  }

  function togglePick(itemName) {
    setPicked((current) => (current.includes(itemName) ? current.filter((entry) => entry !== itemName) : [...current, itemName]))
  }

  return (
    <div className="staff-screen">
      <header className="staff-home-head">
        {endShift ? (
          <button type="button" className="staff-back" onClick={() => go('attendance')}>
            Back
          </button>
        ) : (
          <button type="button" className="staff-back" onClick={() => go('attendance')}>
            Attendance
          </button>
        )}
        <h1>My belongings</h1>
        <p>{todayLine}</p>
      </header>

      {historyOpen ? (
        <section className="home-block">
          {history.length === 0 ? (
            <p className="empty">No belongings history yet.</p>
          ) : (
            <div className="update-feed">
              {history.map((entry) => (
                <article key={entry.id} className="update-row">
                  <strong>
                    {entry.signedInAt ? displayClock(entry.signedInAt) : '—'}
                    {entry.signedOutAt ? ` – ${displayClock(entry.signedOutAt)}` : ''}
                  </strong>
                  <span>
                    {(entry.items || []).map((item) => item.name || item).join(', ') || 'No items'}
                    {entry.locker ? ` · ${entry.locker}` : ''}
                  </span>
                </article>
              ))}
            </div>
          )}
          <button type="button" className="staff-link" onClick={() => setHistoryOpen(false)}>
            Back to belongings
          </button>
        </section>
      ) : (
        <>
          <div className="notice-filters" role="tablist" aria-label="Belongings action">
            <button type="button" role="tab" aria-selected={tab === 'in'} className={tab === 'in' ? 'on' : ''} onClick={() => setTab('in')}>
              Sign in
            </button>
            <button type="button" role="tab" aria-selected={tab === 'out'} className={tab === 'out' ? 'on' : ''} onClick={() => setTab('out')}>
              Sign out
            </button>
          </div>

          {tab === 'in' ? (
            belongings.signedIn ? (
              <p className="home-note">Your belongings are already signed in. Use Sign out when you collect them.</p>
            ) : (
              <>
                <form className="belong-form" onSubmit={addItem}>
                  <label className="field">
                    <span>Name</span>
                    <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Handbag" />
                  </label>
                  <label className="field">
                    <span>Category</span>
                    <select value={category} onChange={(event) => setCategory(event.target.value)}>
                      {CATEGORIES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    <span>Quantity</span>
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(event) => setQuantity(event.target.value)}
                    />
                  </label>
                  <button type="submit" className="home-btn primary" disabled={!name.trim()}>
                    Add item
                  </button>
                </form>
                <section className="home-block">
                  <p className="home-label">Signed in today</p>
                  {draft.length === 0 ? (
                    <p className="empty">Add each item before you confirm.</p>
                  ) : (
                    <ul className="belong-list">
                      {draft.map((item) => (
                        <li key={item.name}>
                          <span>
                            <strong>{itemLabel(item)}</strong>
                            <em>
                              {item.category} · {item.quantity}
                            </em>
                          </span>
                          <b>{item.quantity}</b>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
                <button type="button" className="home-btn primary" disabled={!draft.length} onClick={confirmSignIn}>
                  Confirm sign-in
                </button>
              </>
            )
          ) : belongings.signedIn ? (
            <>
              <p className="home-label">Items to collect</p>
              <p className="home-note">
                {belongings.locker}. Collect every item before you leave.
              </p>
              <ul className="belong-list collect">
                {signedItems.map((item) => (
                  <li key={item.name}>
                    <label>
                      <input
                        type="checkbox"
                        checked={picked.includes(item.name)}
                        onChange={() => togglePick(item.name)}
                      />
                      <span>
                        <strong>{item.name}</strong>
                        <em>
                          {item.category} · {item.quantity}
                        </em>
                      </span>
                    </label>
                    <b>{item.quantity}</b>
                  </li>
                ))}
              </ul>
              <p className="home-note">
                {allCollected
                  ? `All ${signedItems.length} item${signedItems.length === 1 ? '' : 's'} selected for collection`
                  : 'Select every item to confirm collection'}
              </p>
              <button type="button" className="home-btn primary" disabled={!allCollected} onClick={confirmSignOut}>
                Confirm sign-out
              </button>
            </>
          ) : (
            <p className="empty">No belongings are signed in.</p>
          )}

          <button type="button" className="staff-link" onClick={() => setHistoryOpen(true)}>
            View belongings history
          </button>
        </>
      )}
    </div>
  )
}

export function EndShift() {
  return <Belongings mode="endshift" />
}
