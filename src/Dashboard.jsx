import { useEffect, useState } from 'react'
import { signOut } from 'firebase/auth'
import {
  collection, addDoc, doc, updateDoc, deleteDoc, onSnapshot, query, orderBy, serverTimestamp
} from 'firebase/firestore'
import { auth, db } from './firebase'
import './Dashboard.css'

// Line icons, drawn with SVG paths
const paths = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 3',
  star: 'M12 3l3 6 6 1-4.5 4.5 1 6.5-5.500-3-5.500 3 1-6.500L3 10l6-1z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l5 5',
  user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c1-5 15-5 16 0',
  settings: 'M4 6h16M4 12h16M4 18h16M9 4v4M15 10v4M7 16v4',
  logout: 'M10 4H4v16h6M15 8l4 4-4 4M19 12H9',
  link: 'M9 15l6-6M10 6l2-2a5 5 0 0 1 7 7l-2 2M14 18l-2 2a5 5 0 0 1-7-7l2-2',
  folder: 'M3 6h6l2 2h10v11H3z',
  chip: 'M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4',
  board: 'M4 4h16v16H4zM8 8h4v4H8zM12 10h5v7M10 12v5M7 17h.01M17 7h.01',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  play: 'M3 5h18v14H3zM10 9l5 3-5 3z',
  book: 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1v14'
}

function Icon({ name, size = 18 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      style={{ verticalAlign: 'middle', marginRight: 8, flex: 'none' }}>
      <path d={paths[name]} />
    </svg>
  )
}

// Picks a folder icon from words in the folder name
function folderIcon(name) {
  const n = name.toLowerCase()
  if (/embedded|arduino|\biot\b|pcb|electronic/.test(n)) return 'board'
  if (/vlsi|verilog|digital|chip/.test(n)) return 'chip'
  if (/\bweb|code|coding|project|program/.test(n)) return 'code'
  if (/media|video|youtube|movie/.test(n)) return 'play'
  if (/study|notes|book|exam|learn/.test(n)) return 'book'
  return 'folder'
}

const plain = {
  background: 'white', color: '#1f1147', textAlign: 'left',
  border: 'none', padding: '8px 14px'
}

const autoGrid = {
  display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
  gap: 14, marginBottom: 20
}

function Menu({ editText, onEdit, onDelete }) {
  function choose(event, action) {
    event.currentTarget.closest('details').open = false
    action()
  }

  return (
    <details style={{ position: 'absolute', top: 6, right: 10, textAlign: 'right' }}>
      <summary style={{ listStyle: 'none', cursor: 'pointer', fontSize: 22 }}>⋮</summary>
      <div style={{ display: 'flex', flexDirection: 'column', background: 'white', borderRadius: 8 }}>
        <button style={plain} onClick={(e) => choose(e, onEdit)}>{editText}</button>
        <button style={{ ...plain, color: '#be123c' }}
          onClick={(e) => choose(e, onDelete)}>Delete</button>
      </div>
    </details>
  )
}

const cardEvents = {
  style: { position: 'relative' },
  onContextMenu: (e) => {
    e.preventDefault()
    e.currentTarget.querySelector('details').open = true
  },
  onMouseLeave: (e) => {
    e.currentTarget.querySelector('details').open = false
  }
}

const titles = { all: 'All Links', recent: 'Recently Saved', favorites: 'Favorites' }

function Dashboard({ user }) {
  const [links, setLinks] = useState([])
  const [folders, setFolders] = useState([])
  const [view, setView] = useState('all')
  const [selected, setSelected] = useState('')
  const [folderName, setFolderName] = useState('')
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const name = user.displayName || user.email.split('@')[0]

  function listen(type, setItems) {
    const q = query(collection(db, 'users', user.uid, type), orderBy('createdAt', 'desc'))
    return onSnapshot(
      q,
      (snap) => setItems(snap.docs.map((d) => ({
        id: d.id, ...d.data({ serverTimestamps: 'estimate' })
      }))),
      (error) => setMessage(error.code)
    )
  }

  useEffect(() => listen('links', setLinks), [user.uid])
  useEffect(() => listen('folders', setFolders), [user.uid])

  const showError = (error) => setMessage(error.code)

  function add(type, data) {
    setMessage('')
    addDoc(collection(db, 'users', user.uid, type), { ...data, createdAt: serverTimestamp() })
      .catch(showError)
  }
  const update = (type, id, data) =>
    updateDoc(doc(db, 'users', user.uid, type, id), data).catch(showError)
  const remove = (type, id) =>
    deleteDoc(doc(db, 'users', user.uid, type, id)).catch(showError)
  const markOpened = (id) => update('links', id, { lastOpened: serverTimestamp() })
  const toggleFavorite = (link) =>
    update('links', link.id, { favorite: !link.favorite, favoritedAt: serverTimestamp() })

  function openView(newView) {
    setView(newView)
    setSelected('')
  }

  function focusBox(id) {
    setTimeout(() => document.getElementById(id).focus(), 0)
  }

  function createFolder(event) {
    event.preventDefault()
    if (!folderName.trim()) return
    add('folders', { name: folderName.trim(), parentId: selected })
    setFolderName('')
  }

  function saveLink(event) {
    event.preventDefault()
    add('links', { title, url, folderId: selected, favorite: false })
    setTitle('')
    setUrl('')
  }

  function editLink(link) {
    const newTitle = window.prompt('Resource Name', link.title)
    if (newTitle === null) return
    if (!newTitle.trim()) return window.alert('Please enter Resource Name.')
    const newUrl = window.prompt('Link', link.url)
    if (newUrl === null) return
    if (!/^https?:\/\//i.test(newUrl.trim())) {
      return window.alert('The link must start with http:// or https://')
    }
    update('links', link.id, { title: newTitle.trim(), url: newUrl.trim() })
  }

  function deleteLink(link) {
    if (window.confirm('Are you sure you want to delete this resource?')) remove('links', link.id)
  }

  function renameFolder(folder) {
    const newName = window.prompt('Folder name', folder.name)
    if (newName && newName.trim()) update('folders', folder.id, { name: newName.trim() })
  }

  function deleteFolder(folder) {
    const inUse = links.some((l) => l.folderId === folder.id) ||
      folders.some((f) => f.parentId === folder.id)
    if (inUse) return window.alert('Move or delete the links and subfolders inside first.')
    if (window.confirm(`Delete the folder "${folder.name}"?`)) remove('folders', folder.id)
  }

  function path(folder) {
    const parent = folders.find((f) => f.id === folder.parentId)
    return parent ? `${path(parent)} / ${folder.name}` : folder.name
  }

  function folderPath(id) {
    const folder = folders.find((f) => f.id === id)
    return folder ? path(folder) : ''
  }

  const current = folders.find((f) => f.id === selected)
  const children = folders.filter((f) => (f.parentId || '') === selected)

  let shown = selected ? links.filter((l) => l.folderId === selected) : links
  if (view === 'recent') shown = links.slice(0, 8)
  if (view === 'favorites') shown = links.filter((l) => l.favorite)

  const word = search.trim().toLowerCase()
  const results = links.filter((l) =>
    `${l.title} ${folderPath(l.folderId)} ${l.url}`.toLowerCase().includes(word))

  const folderResults = folders.filter((f) => path(f).toLowerCase().includes(word))

  // Opens a folder chosen from the search results
  function openFolder(id) {
    setView('all')
    setSelected(id)
    setSearch('')
    setTimeout(() => document.getElementById('folder-input')
      .closest('section').scrollIntoView({ behavior: 'smooth' }), 0)
  }

  const today = new Date().toDateString()
  const openedDates = links.filter((l) => l.lastOpened).map((l) => l.lastOpened.toDate())
  const openedToday = openedDates.filter((d) => d.toDateString() === today).length
  let lastAccess = '—'
  if (openedDates.length > 0) {
    const last = new Date(Math.max(...openedDates))
    lastAccess = last.toDateString() === today ? 'Today' : last.toLocaleDateString('en-IN')
  }
  const starCount = (f) => links.filter((l) => l.favorite && l.folderId === f.id).length
  const top = [...folders].sort((a, b) => starCount(b) - starCount(a))[0]
  const favoriteFolder = top && starCount(top) > 0 ? top.name : '—'

  const stats = [
    ['folder', 'Total Folders', folders.length],
    ['chip', 'Accessed Today', openedToday],
    ['clock', 'Last Access', lastAccess],
    ['star', 'Favorite Folder', favoriteFolder]
  ]

  const activity = []
  const note = (time, icon, text) => time && activity.push({ time: time.toDate(), icon, text })
  folders.forEach((f) => note(f.createdAt, 'folder', `Created folder ${f.name}`))
  links.forEach((l) => {
    note(l.createdAt, 'link', `Saved ${l.title}`)
    note(l.lastOpened, 'clock', `Opened ${l.title}`)
    if (l.favorite) note(l.favoritedAt, 'star', `Marked ${l.title} as favorite`)
  })
  activity.sort((a, b) => b.time - a.time)

  const actions = [
    ['folder', 'Add Folder', () => { openView('all'); focusBox('folder-input') }],
    ['link', 'Add Link', () => { openView('all'); focusBox('title-input') }],
    ['search', 'Search', () => focusBox('search')],
    ['home', 'View All', () => openView('all')]
  ]

  const menu = [
    ['home', 'Dashboard', 'all'],
    ['clock', 'Recently Saved', 'recent'],
    ['star', 'Favorites', 'favorites']
  ]

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="logo"><Icon name="chip" size={34} /><br />My Digital Space</div>
        {menu.map(([icon, label, key]) => (
          <button key={key} className={view === key ? 'active' : ''} onClick={() => openView(key)}>
            <Icon name={icon} />{label}
          </button>
        ))}
        <button onClick={() => focusBox('search')}><Icon name="search" />Search</button>
        <button disabled><Icon name="user" />Profile</button>
        <button disabled><Icon name="settings" />Settings</button>
        <button onClick={() => signOut(auth)}><Icon name="logout" />Logout</button>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="search">
            <input id="search" placeholder="Search links or folders..."
              value={search} onChange={(e) => setSearch(e.target.value)} />
            {word && (
              <div className="results">
                {results.length === 0 && folderResults.length === 0 && <p>No matches</p>}
                {folderResults.map((f) => (
                  <a key={f.id} href="#" onClick={(e) => { e.preventDefault(); openFolder(f.id) }}>
                    <Icon name={folderIcon(f.name)} />{path(f)} <small>Folder</small>
                  </a>
                ))}
                {results.map((l) => (
                  <a key={l.id} href={l.url} target="_blank" rel="noreferrer"
                    onClick={() => markOpened(l.id)}>
                    {l.title} <small>{folderPath(l.folderId)}</small>
                  </a>
                ))}
              </div>
            )}
          </div>
          <div className="user">
            {user.photoURL && <img src={user.photoURL} alt="" referrerPolicy="no-referrer" />}
            <strong>Hi, {name}</strong>
          </div>
        </header>

        <section className="banner">
          <h1>Welcome Back,<br />{name}!</h1>
          <p>Organize your library, access anytime...</p>
        </section>

        <div style={autoGrid}>
          {stats.map(([icon, label, value]) => (
            <div key={label} style={{ borderRadius: 14, padding: 16 }}>
              <div><Icon name={icon} />{label}</div>
              <strong style={{ fontSize: 26 }}>{value}</strong>
            </div>
          ))}
        </div>

        <section className="panel">
          <h2>Quick Actions</h2>
          <div style={{ ...autoGrid, marginBottom: 0 }}>
            {actions.map(([icon, label, action]) => (
              <button key={label} onClick={action}><Icon name={icon} />{label}</button>
            ))}
          </div>
        </section>

        {view === 'all' && (
          <section className="panel">
            <h2>{current ? path(current) : 'Your Library Folders'}</h2>
            {current && (
              <button onClick={() => setSelected(current.parentId || '')}>← Back</button>
            )}
            <p />
            <form className="add-form" onSubmit={createFolder}>
              <input id="folder-input"
                placeholder={current ? 'New subfolder name' : 'New folder name'}
                value={folderName} onChange={(e) => setFolderName(e.target.value)} required />
              <button type="submit">+ Create {current ? 'Subfolder' : 'Folder'}</button>
            </form>
            <br />
            <div className="grid">
              {children.map((f) => (
                <div key={f.id} className="card folder" {...cardEvents}>
                  <Menu editText="Rename"
                    onEdit={() => renameFolder(f)} onDelete={() => deleteFolder(f)} />
                  <span style={{ color: '#22d3ee' }}>
                    <Icon name={folderIcon(f.name)} size={60} />
                  </span>
                  <strong>{f.name}</strong>
                  <span>
                    {links.filter((l) => l.folderId === f.id).length} links ·{' '}
                    {folders.filter((s) => s.parentId === f.id).length} subfolders
                  </span>
                  <button onClick={() => setSelected(f.id)}>Open →</button>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="panel">
          <h2>{current ? `Links in ${current.name}` : titles[view]} ({shown.length})</h2>
          {view === 'all' && (
            <form className="add-form" onSubmit={saveLink}>
              <input id="title-input" placeholder="Resource Name" value={title}
                onChange={(e) => setTitle(e.target.value)} required />
              <input type="url" placeholder="Paste link (https://...)" value={url}
                onChange={(e) => setUrl(e.target.value)} required />
              <button type="submit">Save Link</button>
            </form>
          )}
          <p>{message}</p>
          <div className="grid">
            {shown.map((link) => (
              <div key={link.id} className="card folder" {...cardEvents}>
                <Menu editText="Edit"
                  onEdit={() => editLink(link)} onDelete={() => deleteLink(link)} />
                <button title="Favorite"
                  style={{ background: 'transparent', border: 'none', fontSize: 24 }}
                  onClick={() => toggleFavorite(link)}>
                  {link.favorite ? '★' : '☆'}
                </button>
                <a href={link.url} target="_blank" rel="noreferrer"
                  onClick={() => markOpened(link.id)}>{link.title}</a>
                <small>{link.createdAt?.toDate().toLocaleDateString('en-IN')}</small>
                <select value={link.folderId || ''}
                  onChange={(e) => update('links', link.id, { folderId: e.target.value })}>
                  <option value="">No folder</option>
                  {folders.map((f) => <option key={f.id} value={f.id}>{path(f)}</option>)}
                </select>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>Recent Activity</h2>
          {activity.length === 0 && <p>No activity yet.</p>}
          {activity.slice(0, 5).map((a, i) => (
            <p key={i}>
              <Icon name={a.icon} />{a.text} <small>· {a.time.toLocaleString('en-IN')}</small>
            </p>
          ))}
        </section>

        <footer style={{ textAlign: 'center', padding: 12 }}>
          © {new Date().getFullYear()} My Digital Space · Build. Learn. Innovate.
        </footer>
      </main>
    </div>
  )
}

export default Dashboard