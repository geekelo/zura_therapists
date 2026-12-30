import { useStore } from '../store'
import { coverageCounts, timelineUpdates } from '../data'

export default function Timeline() {
  const { therapist, bundle, house, go } = useStore()
  const coverage = coverageCounts(therapist, bundle)
  const updates = timelineUpdates({ house, bundle, therapist })

  function openUpdate(update) {
    go(update.target.route, update.target)
  }

  return (
    <div className="staff-screen">
      <header className="staff-home-head">
        <h1>Timeline</h1>
        <p>All staff updates</p>
      </header>

      <section className="cover-grid" aria-label="Staffing coverage">
        <article className="cover-card">
          <strong>{coverage.present}</strong>
          <span>Staff present</span>
        </article>
        <article className="cover-card">
          <strong>{coverage.next}</strong>
          <span>Next shift</span>
        </article>
      </section>

      <section className="home-block">
        <p className="home-label">Latest updates</p>
        {updates.length === 0 ? (
          <p className="empty">No staff updates yet.</p>
        ) : (
          <div className="update-feed">
            {updates.map((update) => (
              <button key={update.id} type="button" className="update-row" onClick={() => openUpdate(update)}>
                <strong>{update.title}</strong>
                <span>{update.meta}</span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
