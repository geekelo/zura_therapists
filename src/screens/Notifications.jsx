import { useState } from 'react'
import { useStore } from '../store'
import { staffNotifications } from '../data'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
]

export default function Notifications() {
  const { therapist, bundle, house, go, seeAnnouncement } = useStore()
  const [filter, setFilter] = useState('all')
  const items = staffNotifications({ house, bundle, therapist })
  const visible = filter === 'unread' ? items.filter((item) => item.unread) : items

  function openItem(item) {
    if (item.target.selectedAnnouncementId) seeAnnouncement(item.target.selectedAnnouncementId)
    go(item.target.route, item.target)
  }

  return (
    <div className="staff-screen">
      <header className="staff-home-head">
        <h1>Notifications</h1>
        <p>New activity</p>
      </header>

      <div className="notice-filters" role="tablist" aria-label="Notification filter">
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
        <p className="empty">{filter === 'unread' ? 'Nothing unread.' : 'No activity yet.'}</p>
      ) : (
        <div className="notice-feed">
          {visible.map((item) => (
            <button key={item.id} type="button" className="notice-row" onClick={() => openItem(item)}>
              <strong>{item.title}</strong>
              <span>{item.body}</span>
              {item.unread ? <em className="unread-pill">Unread</em> : null}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
