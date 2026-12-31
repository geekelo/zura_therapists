import { useState } from 'react'
import { useStore } from '../store'
import { APP_TODAY, TYPE_NAME, taskDeadline, taskDueLabel, whenLabel } from '../data'

const FILTERS = [
  { id: 'open', label: 'Open' },
  { id: 'done', label: 'Done' },
]

function statusLabel(task) {
  return task.status === 'done' ? 'Done' : 'Open'
}

export default function Tasks() {
  const { therapist, bundle, selectedTaskId, go, setTaskStatus, toggleCheck, addTaskNote } = useStore()
  const [filter, setFilter] = useState('open')
  const [showAll, setShowAll] = useState(false)
  const [reportsOpen, setReportsOpen] = useState(false)
  const [note, setNote] = useState('')

  const pool = bundle.tasks.filter((task) => {
    if (filter === 'done') return task.status === 'done'
    return task.status !== 'done'
  })
  const tasks = (showAll ? pool : pool.filter((task) => task.date === APP_TODAY || filter === 'done')).slice().sort((a, b) => {
    return b.date.localeCompare(a.date) || (a.time || '').localeCompare(b.time || '')
  })
  const active = bundle.tasks.find((task) => task.id === selectedTaskId)

  function saveNote(event) {
    event.preventDefault()
    if (!active || !note.trim()) return
    addTaskNote(active.id, note.trim())
    setNote('')
  }

  if (active) {
    return (
      <div className="staff-screen">
        <header className="staff-home-head">
          <button type="button" className="staff-back" onClick={() => go('tasks', { selectedTaskId: null })}>
            Tasks
          </button>
          <h1>Task details</h1>
          <p>
            {TYPE_NAME[active.type] || 'Task'} {active.status === 'done' ? 'complete' : 'in progress'}
          </p>
        </header>
        <article className="task-detail">
          <h2>{active.title}</h2>
          <dl className="clock-meta stacked">
            <div>
              <dt>Assigned to</dt>
              <dd>{therapist.name}</dd>
            </div>
            <div>
              <dt>Deadline</dt>
              <dd>{taskDeadline(active)}</dd>
            </div>
          </dl>
          <p className="home-label">Instructions</p>
          <p>{active.detail}</p>
          {active.place ? <p className="home-note">{active.place}{active.channel ? ` · ${active.channel}` : ''}</p> : null}
          {active.checklist?.length ? (
            <ul className="checks">
              {active.checklist.map((item, index) => (
                <li key={item.label}>
                  <label className={item.done ? 'check done' : 'check'}>
                    <input type="checkbox" checked={item.done} onChange={() => toggleCheck(active.id, index)} />
                    <span>{item.label}</span>
                  </label>
                </li>
              ))}
            </ul>
          ) : null}
          {active.status !== 'done' ? (
            <button type="button" className="home-btn primary" onClick={() => setTaskStatus(active.id, 'done')}>
              Mark as complete
            </button>
          ) : (
            <p className="home-note">This task is done.</p>
          )}
          <button type="button" className="staff-link" onClick={() => setReportsOpen((open) => !open)}>
            {reportsOpen ? 'Hide private reports' : 'Open private reports'}
          </button>
          {reportsOpen ? (
            <section className="home-block">
              {(active.notes || []).length === 0 ? (
                <p className="empty">No private reports on this task yet.</p>
              ) : (
                active.notes.map((item) => (
                  <p key={item.id} className="note">
                    {item.text}
                    <span>{whenLabel(item.at)}</span>
                  </p>
                ))
              )}
              <form onSubmit={saveNote} className="belong-form">
                <label className="field">
                  <span>Add a private report</span>
                  <textarea value={note} onChange={(event) => setNote(event.target.value)} />
                </label>
                <button className="home-btn secondary" type="submit" disabled={!note.trim()}>
                  Save report
                </button>
              </form>
            </section>
          ) : null}
        </article>
      </div>
    )
  }

  return (
    <div className="staff-screen">
      <header className="staff-home-head">
        <h1>Tasks</h1>
        <p>Assigned to you</p>
      </header>
      <div className="notice-filters" role="tablist" aria-label="Task filter">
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
      {tasks.length === 0 ? (
        <p className="empty">{filter === 'done' ? 'No completed tasks yet.' : 'No open tasks.'}</p>
      ) : (
        <div className="notice-feed">
          {tasks.map((task) => (
            <button
              key={task.id}
              type="button"
              className="notice-row task-row"
              onClick={() => go('tasks', { selectedTaskId: task.id })}
            >
              <strong>{task.title}</strong>
              <span>
                {taskDueLabel(task)}
                {task.place ? ` · ${task.place}` : ''}
              </span>
              <em className={task.status === 'done' ? 'status-pill done' : 'status-pill open'}>{statusLabel(task)}</em>
            </button>
          ))}
        </div>
      )}
      <button type="button" className="staff-link" onClick={() => setShowAll((value) => !value)}>
        {showAll ? 'Show today only' : 'View all tasks'}
      </button>
    </div>
  )
}
