import { useStore } from '../store'
import { isStandardsPost, unreadAnnouncements } from '../data'

export default function Rooms() {
  const { therapist, bundle, house, go } = useStore()
  const unread = unreadAnnouncements(house.announcements, bundle.seenAnnouncements).length
  const openTasks = bundle.tasks.filter((task) => task.status !== 'done').length
  const openIssues = (bundle.issues || []).filter((issue) => issue.status !== 'done').length
  const learningLeft = bundle.modules.filter((item) => item.status !== 'complete').length
  const socialOpen = bundle.tasks.filter((task) => task.type === 'social' && task.status !== 'done').length
  const standards = (house.posts || []).filter(
    (post) => isStandardsPost(post) && (!post.to || post.to === therapist.name || post.from === therapist.name),
  ).length
  const rosterOpen = bundle.tasks.filter((task) => task.date && task.status !== 'done').length

  const groups = [
    {
      label: 'Floor',
      rows: [
        { id: 'announcements', title: 'Announcements', meta: 'Latest updates', count: unread, route: 'announcements' },
        { id: 'tasks', title: 'Tasks', meta: 'Open and done', count: openTasks, route: 'tasks' },
        { id: 'accountability', title: 'Personal accountability', meta: 'Issues and follow-through', count: openIssues, route: 'accountability' },
      ],
    },
    {
      label: 'House',
      rows: [
        { id: 'learning', title: 'Learning hub', meta: 'Training and learning', count: learningLeft, route: 'learning' },
        { id: 'social', title: 'Social media', meta: 'Content and posting', count: socialOpen, route: 'social' },
        { id: 'standards', title: 'Standards', meta: 'Rules and documents', count: standards, route: 'standards' },
        { id: 'attendance', title: 'Calendar / roster', meta: 'Shifts and scheduling', count: rosterOpen, route: 'attendance' },
        { id: 'sessions', title: 'Psychotherapy', meta: 'Stillwater sessions', count: 0, route: 'sessions' },
      ],
    },
  ]

  return (
    <div className="staff-screen">
      <header className="staff-home-head">
        <h1>Rooms</h1>
        <p>Staff activity hubs</p>
      </header>
      {groups.map((group) => (
        <section key={group.label} className="home-block">
          <p className="home-label">{group.label}</p>
          <div className="room-list">
            {group.rows.map((row) => (
              <button
                key={row.id}
                type="button"
                className="room-row"
                onClick={() =>
                  go(row.route, {
                    selectedTaskId: row.route === 'tasks' ? null : undefined,
                    selectedAnnouncementId: row.route === 'announcements' ? null : undefined,
                    selectedIssueId: row.route === 'accountability' ? null : undefined,
                  })
                }
              >
                <span>
                  <strong>{row.title}</strong>
                  <em>{row.meta}</em>
                </span>
                {row.count ? <b>{row.count}</b> : null}
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export function SocialRoom() {
  const { bundle, go } = useStore()
  const tasks = bundle.tasks.filter((task) => task.type === 'social')

  return (
    <div className="staff-screen">
      <header className="staff-home-head">
        <button type="button" className="staff-back" onClick={() => go('rooms')}>
          Rooms
        </button>
        <h1>Social media</h1>
        <p>Content and posting</p>
      </header>
      <div className="update-feed">
        {tasks.map((task) => (
          <button key={task.id} type="button" className="update-row" onClick={() => go('tasks', { selectedTaskId: task.id })}>
            <strong>{task.title}</strong>
            <span>
              {task.place} · {task.status === 'done' ? 'Done' : 'Open'}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

export function StandardsRoom() {
  const { therapist, house, go } = useStore()
  const posts = (house.posts || []).filter(
    (post) => isStandardsPost(post) && (!post.to || post.to === therapist.name || post.from === therapist.name),
  )

  return (
    <div className="staff-screen">
      <header className="staff-home-head">
        <button type="button" className="staff-back" onClick={() => go('rooms')}>
          Rooms
        </button>
        <h1>Standards</h1>
        <p>Rules and documents</p>
      </header>
      <div className="update-feed">
        {posts.map((post) => (
          <button key={post.id} type="button" className="update-row" onClick={() => go('post', { selectedPostId: post.id })}>
            <strong>{post.title}</strong>
            <span>{post.from}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
