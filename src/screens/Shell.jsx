import { useEffect, useRef } from 'react'
import { useStore } from '../store'
import { APP_TODAY, unreadAnnouncements, unreadNotificationCount, unreadTalk } from '../data'
import Today from './Today'
import Messages from './Messages'
import Tasks from './Tasks'
import Sessions from './Sessions'
import Reviews from './Reviews'
import Applications from './Applications'
import Learning from './Learning'
import Earnings from './Earnings'
import Queries from './Queries'
import Escalate from './Escalate'
import Bio from './Bio'
import Attendance from './Attendance'
import Announcements from './Announcements'
import Chat from './Chat'
import Posts from './Posts'
import Timeline from './Timeline'
import Notifications from './Notifications'
import Accountability from './Accountability'
import Rooms, { SocialRoom, StandardsRoom } from './Rooms'
import Belongings, { EndShift } from './Belongings'
import ShiftComplete from './ShiftComplete'

const SCREENS = {
  posts: Timeline,
  post: Posts,
  notifications: Notifications,
  accountability: Accountability,
  today: Today,
  messages: Messages,
  rooms: Rooms,
  tasks: Tasks,
  sessions: Sessions,
  social: SocialRoom,
  standards: StandardsRoom,
  reviews: Reviews,
  applications: Applications,
  learning: Learning,
  earnings: Earnings,
  queries: Queries,
  escalate: Escalate,
  bio: Bio,
  attendance: Attendance,
  belongings: Belongings,
  endshift: EndShift,
  shift: ShiftComplete,
  announcements: Announcements,
  chat: Chat,
}

const TABS = [
  {
    id: 'home',
    label: 'Home',
    primary: 'today',
    routes: ['today', 'posts', 'post', 'notifications', 'chat', 'attendance', 'belongings', 'endshift', 'shift'],
    extras: [
      { id: 'today', label: 'Home' },
      { id: 'posts', label: 'Timeline' },
      { id: 'notifications', label: 'Notifications' },
      { id: 'chat', label: 'Chat' },
      { id: 'attendance', label: 'Attendance' },
    ],
  },
  {
    id: 'rooms',
    label: 'Rooms',
    primary: 'rooms',
    routes: ['rooms', 'tasks', 'sessions', 'announcements', 'accountability', 'social', 'standards'],
    extras: [
      { id: 'rooms', label: 'Rooms' },
      { id: 'tasks', label: 'Tasks' },
      { id: 'announcements', label: 'Announcements' },
      { id: 'accountability', label: 'Accountability' },
      { id: 'sessions', label: 'Psychotherapy' },
    ],
  },
  {
    id: 'requests',
    label: 'Requests',
    primary: 'applications',
    routes: ['applications', 'queries', 'escalate', 'messages'],
    extras: [
      { id: 'applications', label: 'Leave & funding' },
      { id: 'queries', label: 'Queries' },
      { id: 'escalate', label: 'Escalate' },
      { id: 'messages', label: 'Messages' },
    ],
  },
  {
    id: 'profile',
    label: 'Profile',
    primary: 'bio',
    routes: ['bio', 'learning', 'earnings', 'reviews'],
    extras: [
      { id: 'bio', label: 'My details' },
      { id: 'learning', label: 'Learning' },
      { id: 'earnings', label: 'Earnings' },
      { id: 'reviews', label: 'Reviews' },
    ],
  },
]

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" />
    </svg>
  )
}

function RoomsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="4" width="7" height="7" rx="1.4" />
      <rect x="13" y="4" width="7" height="7" rx="1.4" />
      <rect x="4" y="13" width="7" height="7" rx="1.4" />
      <rect x="13" y="13" width="7" height="7" rx="1.4" />
    </svg>
  )
}

function RequestsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12.5 9.2 17 19 7" />
    </svg>
  )
}

function ProfileIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="7.5" />
      <circle cx="12" cy="12" r="2.4" />
    </svg>
  )
}

const TAB_ICONS = {
  home: HomeIcon,
  rooms: RoomsIcon,
  requests: RequestsIcon,
  profile: ProfileIcon,
}

function tabFor(route) {
  return TABS.find((tab) => tab.routes.includes(route)) || TABS[0]
}

export default function Shell() {
  const { therapist, bundle, house, route, go, logout, flash, clearFlash } = useStore()
  const mainRef = useRef(null)
  const unread = bundle.messages.filter((message) => message.unread).length
  const openTasks = bundle.tasks.filter((task) => task.status !== 'done').length
  const reviewDue = !bundle.team.some((review) => review.date === APP_TODAY && review.from === therapist.name)
  const clockedIn = (bundle.attendance || []).some((day) => day.date === APP_TODAY && day.clockIn)
  const announceNew = unreadAnnouncements(house.announcements, bundle.seenAnnouncements).length
  const noticeNew = unreadNotificationCount({ house, bundle, therapist })
  const chatNew = unreadTalk(house.talk, therapist.name, bundle.seenTalk).length
  const activeTab = tabFor(route)
  const onHome = route === 'today'
  const onConcept = [
    'posts',
    'notifications',
    'attendance',
    'belongings',
    'endshift',
    'shift',
    'rooms',
    'tasks',
    'announcements',
    'accountability',
    'social',
    'standards',
  ].includes(route)

  const groups = [
    {
      label: 'Work',
      items: [
        { id: 'today', label: 'Home' },
        { id: 'posts', label: 'Timeline' },
        { id: 'notifications', label: 'Notifications', badge: noticeNew },
        { id: 'attendance', label: 'Attendance', dot: !clockedIn },
        { id: 'rooms', label: 'Rooms' },
        { id: 'messages', label: 'Messages', badge: unread },
        { id: 'chat', label: 'Chat', badge: chatNew },
        { id: 'announcements', label: 'Announcements', badge: announceNew },
        { id: 'tasks', label: 'Tasks', badge: openTasks },
        { id: 'accountability', label: 'Accountability' },
      ],
    },
    {
      label: 'Practice',
      items: [
        { id: 'sessions', label: 'Psychotherapy' },
        { id: 'reviews', label: 'Reviews', dot: reviewDue },
      ],
    },
    {
      label: 'Desk',
      items: [
        { id: 'applications', label: 'Leave & funding' },
        { id: 'learning', label: 'Learning' },
        { id: 'earnings', label: 'Earnings' },
        { id: 'queries', label: 'Queries' },
        { id: 'escalate', label: 'Escalate' },
        { id: 'bio', label: 'My details' },
      ],
    },
  ]

  useEffect(() => {
    mainRef.current?.scrollTo(0, 0)
    window.scrollTo(0, 0)
  }, [route])

  useEffect(() => {
    document.body.classList.toggle('home-screen', onHome || onConcept)
    return () => document.body.classList.remove('home-screen')
  }, [onHome, onConcept])

  const Screen = SCREENS[route] || Today

  function current(id) {
    if (id === 'posts' && (route === 'accountability' || route === 'post')) return true
    return route === id
  }

  function itemButton(item) {
    return (
      <button
        key={item.id}
        type="button"
        className={current(item.id) ? 'nav-btn active' : 'nav-btn'}
        aria-current={current(item.id) ? 'page' : undefined}
        onClick={() => go(item.id)}
      >
        <span>{item.label}</span>
        {item.badge ? <span className="badge">{item.badge}</span> : null}
        {item.dot ? <span className="dot" aria-label="Due today" /> : null}
      </button>
    )
  }

  function tabBadge(tab) {
    if (tab.id === 'home') return announceNew + chatNew
    if (tab.id === 'rooms') return openTasks
    if (tab.id === 'requests') return unread
    if (tab.id === 'profile' && reviewDue) return 0
    return 0
  }

  function tabDot(tab) {
    if (tab.id === 'home') return !clockedIn
    if (tab.id === 'profile') return reviewDue
    return false
  }

  return (
    <div className={onHome || onConcept ? 'shell home-shell' : 'shell'}>
      <aside className="sider">
        <div className="brand">
          <strong>Zura</strong>
          <span>Therapist studio</span>
        </div>
        <div className="nav-scroll">
          {groups.map((group) => (
            <div key={group.label} className="nav-group">
              <p className="nav-label">{group.label}</p>
              {group.items.map(itemButton)}
            </div>
          ))}
        </div>
        <div className="sider-foot">
          <div className="who">
            <span className="avatar" aria-hidden="true">
              {therapist.initials}
            </span>
            <span>
              <strong>{therapist.name}</strong>
              <span>{therapist.id}</span>
            </span>
          </div>
          <button type="button" className="text-btn" onClick={logout}>
            Sign out
          </button>
        </div>
      </aside>
      <div className="main" ref={mainRef}>
        <div className={onHome || onConcept ? 'mobile-bar home-mobile-bar' : 'mobile-bar'}>
          <div className="brand">
            <strong>Zura</strong>
            <span>{therapist.first}</span>
          </div>
          <button type="button" className="text-btn" onClick={logout}>
            Sign out
          </button>
        </div>
        <div className={onHome || onConcept ? 'page home-page' : 'page'}>
          {flash ? (
            <div className="flash" role="status">
              <p>{flash}</p>
              <button type="button" onClick={clearFlash} aria-label="Dismiss">
                Close
              </button>
            </div>
          ) : null}
          {!onHome && !onConcept && activeTab.extras.length > 1 ? (
            <div className="tab-rail" role="tablist" aria-label={`${activeTab.label} sections`}>
              {activeTab.extras.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={current(item.id) || (item.id === 'posts' && route === 'accountability')}
                  className={current(item.id) || (item.id === 'posts' && route === 'accountability') ? 'on' : ''}
                  onClick={() => go(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          ) : null}
          <Screen />
        </div>
      </div>
      <nav className="tabbar" aria-label="Staff">
        {TABS.map((tab) => {
          const Icon = TAB_ICONS[tab.id]
          const on = activeTab.id === tab.id
          const badge = tabBadge(tab)
          return (
            <button
              key={tab.id}
              type="button"
              className={on ? 'tab on' : 'tab'}
              aria-current={on ? 'page' : undefined}
              onClick={() => go(tab.primary)}
            >
              <span className="tab-icon">
                <Icon />
                {badge ? <span className="badge">{badge}</span> : null}
                {tabDot(tab) ? <span className="dot" aria-label="Due today" /> : null}
              </span>
              <span>{tab.label}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}
