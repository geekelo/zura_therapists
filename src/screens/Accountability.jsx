import { useState } from 'react'
import { useStore } from '../store'
import { clockStamp, displayClock, whenLabel } from '../data'

const FILTERS = [
  { id: 'open', label: 'Issues' },
  { id: 'done', label: 'Done' },
]

function byNewest(a, b) {
  return b.date.localeCompare(a.date) || (b.time || '').localeCompare(a.time || '')
}

export default function Accountability() {
  const { therapist, bundle, house, selectedIssueId, go, addIssue, convertIssue, closeIssue } = useStore()
  const [filter, setFilter] = useState('open')
  const [composing, setComposing] = useState(false)
  const [recordOpen, setRecordOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [place, setPlace] = useState('')
  const [body, setBody] = useState('')
  const [evidence, setEvidence] = useState('')
  const [error, setError] = useState('')
  const issues = (bundle.issues || []).slice().sort(byNewest)
  const visible = issues.filter((issue) => (filter === 'done' ? issue.status === 'done' : issue.status !== 'done'))
  const active = issues.find((issue) => issue.id === selectedIssueId)
  const linked = active?.taskId ? bundle.tasks.find((task) => task.id === active.taskId) : null
  const reports = (house.reports || []).slice().sort(byNewest)

  function file(event) {
    event.preventDefault()
    if (title.trim().length < 3) {
      setError('Give the issue a short title.')
      return
    }
    if (body.trim().length < 8) {
      setError('Write what happened.')
      return
    }
    addIssue({
      from: therapist.name,
      title: title.trim(),
      place: place.trim(),
      body: body.trim(),
      evidence: evidence.trim(),
      time: clockStamp(),
    })
    setTitle('')
    setPlace('')
    setBody('')
    setEvidence('')
    setError('')
    setComposing(false)
    setFilter('open')
  }

  if (active) {
    return (
      <div className="staff-screen">
        <header className="staff-home-head">
          <button type="button" className="staff-back" onClick={() => go('accountability', { selectedIssueId: null })}>
            Accountability
          </button>
          <h1>Issue details</h1>
          <p>{active.status === 'done' ? 'Resolved' : 'Needs attention'}</p>
        </header>
        <article className="task-detail">
          <h2>{active.title}</h2>
          <p className="home-label">Noted by</p>
          <p>
            {active.notedBy === therapist.name ? 'me' : active.notedBy}
            {active.date ? `, ${whenLabel(active.date)}` : ''}
            {active.time ? `, ${displayClock(active.time)}` : ''}
          </p>
          <p>{active.body}</p>
          {active.evidence ? <p className="home-note">{active.evidence}</p> : null}
          {active.status !== 'done' && !active.taskId ? (
            <button type="button" className="home-btn primary" onClick={() => convertIssue(active.id)}>
              Convert to my task
            </button>
          ) : null}
          {linked ? (
            <section className="home-block">
              <p className="home-label">Task preview</p>
              <button type="button" className="update-row" onClick={() => go('tasks', { selectedTaskId: linked.id })}>
                <strong>{linked.title}</strong>
                <span>{linked.status === 'done' ? 'Done' : 'Open'} · assigned to you</span>
              </button>
            </section>
          ) : null}
          {active.status !== 'done' ? (
            <button type="button" className="staff-link" onClick={() => closeIssue(active.id)}>
              Mark issue done
            </button>
          ) : null}
        </article>
      </div>
    )
  }

  if (composing) {
    return (
      <div className="staff-screen">
        <header className="staff-home-head">
          <button type="button" className="staff-back" onClick={() => setComposing(false)}>
            Accountability
          </button>
          <h1>New issue</h1>
          <p>Log a short description</p>
        </header>
        <form className="belong-form" onSubmit={file}>
          <label className="field">
            <span>Title</span>
            <input value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>
          <label className="field">
            <span>Place</span>
            <input value={place} onChange={(event) => setPlace(event.target.value)} placeholder="Housekeeping" />
          </label>
          <label className="field">
            <span>Description</span>
            <textarea value={body} onChange={(event) => setBody(event.target.value)} />
          </label>
          <label className="field">
            <span>Evidence note</span>
            <input value={evidence} onChange={(event) => setEvidence(event.target.value)} placeholder="Optional" />
          </label>
          {error ? <p className="error">{error}</p> : null}
          <button className="home-btn primary" type="submit">
            Save issue
          </button>
        </form>
      </div>
    )
  }

  if (recordOpen) {
    return (
      <div className="staff-screen">
        <header className="staff-home-head">
          <button type="button" className="staff-back" onClick={() => setRecordOpen(false)}>
            Accountability
          </button>
          <h1>House record</h1>
          <p>Reports the floor has filed</p>
        </header>
        <div className="update-feed">
          {reports.map((report) => (
            <article key={report.id} className="update-row">
              <strong>{report.title}</strong>
              <span>
                {whenLabel(report.date)} · {report.from}
              </span>
              <span>{report.body}</span>
            </article>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="staff-screen">
      <header className="staff-home-head">
        <h1>Accountability</h1>
        <p>Issues assigned to you</p>
      </header>
      <div className="notice-filters" role="tablist" aria-label="Issue filter">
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
        <p className="empty">{filter === 'done' ? 'No resolved issues yet.' : 'No open issues.'}</p>
      ) : (
        <div className="notice-feed">
          {visible.map((issue) => (
            <button
              key={issue.id}
              type="button"
              className="notice-row task-row"
              onClick={() => go('accountability', { selectedIssueId: issue.id })}
            >
              <strong>{issue.title}</strong>
              <span>
                {issue.place}
                {issue.time ? ` · ${displayClock(issue.time)}` : ''}
              </span>
              <em className={issue.status === 'done' ? 'status-pill done' : 'status-pill wait'}>
                {issue.status === 'done' ? 'Resolved' : 'Open'}
              </em>
            </button>
          ))}
        </div>
      )}
      <button type="button" className="home-btn primary" onClick={() => setComposing(true)}>
        New issue
      </button>
      <button type="button" className="staff-link" onClick={() => go('reviews')}>
        View points & reviews
      </button>
      <button type="button" className="staff-link" onClick={() => setRecordOpen(true)}>
        House record
      </button>
      <button type="button" className="staff-link" onClick={() => go('posts')}>
        Back to timeline
      </button>
    </div>
  )
}
