import { useEffect, useState } from 'react'
import { useStore } from '../store'
import { displayClock, whenLabel } from '../data'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
]

function firstSentence(text) {
  const value = (text || '').trim()
  return value.split(/(?<=\.)\s/)[0] || value
}

export default function Announcements() {
  const { house, bundle, seeAnnouncement, selectedAnnouncementId, go } = useStore()
  const [filter, setFilter] = useState('all')
  const seen = new Set(bundle.seenAnnouncements || [])
  const items = (house.announcements || [])
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time))
  const visible = filter === 'unread' ? items.filter((item) => !seen.has(item.id)) : items
  const active = items.find((item) => item.id === selectedAnnouncementId)

  useEffect(() => {
    if (active && !seen.has(active.id)) seeAnnouncement(active.id)
  }, [active])

  if (active) {
    return (
      <div className="staff-screen">
        <header className="staff-home-head">
          <button type="button" className="staff-back" onClick={() => go('announcements', { selectedAnnouncementId: null })}>
            Announcements
          </button>
          <h1>{active.title}</h1>
          <p>
            {active.from} · {whenLabel(active.date)} · {displayClock(active.time)}
          </p>
        </header>
        <article className="announce-body">
          <p>{active.body}</p>
        </article>
      </div>
    )
  }

  return (
    <div className="staff-screen">
      <header className="staff-home-head">
        <h1>Announcements</h1>
        <p>Official staff updates</p>
      </header>
      <div className="notice-filters" role="tablist" aria-label="Announcement filter">
        {FILTERS.map((option) => (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={filter === option.id}
            className={filter === option.id ? 'on' : ''}
            onClick={() => setFilter(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <p className="empty">{filter === 'unread' ? 'Nothing unread.' : 'No announcements yet.'}</p>
      ) : (
        <div className="notice-feed">
          {visible.map((item) => (
            <button
              key={item.id}
              type="button"
              className="notice-row announce-row"
              onClick={() => go('announcements', { selectedAnnouncementId: item.id })}
            >
              <strong>{item.title}</strong>
              <span>
                {whenLabel(item.date)} · {displayClock(item.time)}
              </span>
              <span>{firstSentence(item.body)}</span>
              {seen.has(item.id) ? null : <em className="unread-pill">Unread</em>}
              <span className="announce-open">Open announcement</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
