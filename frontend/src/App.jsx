import { useEffect, useState } from 'react'
import {
  Link,
  Routes,
  Route,
  useParams,
  useNavigate,
} from 'react-router-dom'
import './App.css'

// ==========================================
// API HELPER
// ==========================================

async function apiRequest(url, options = {}) {
  const method = (options.method || 'GET').toUpperCase()

  const headers = {
    Accept: 'application/json',
    ...options.headers,
  }

  if (method !== 'GET') {
    await fetch('/sanctum/csrf-cookie', {
      credentials: 'include',
    })

    const csrfCookie = document.cookie
      .split('; ')
      .find((cookie) => cookie.startsWith('XSRF-TOKEN='))

    if (csrfCookie) {
      headers['X-XSRF-TOKEN'] = decodeURIComponent(
        csrfCookie.substring('XSRF-TOKEN='.length)
      )
    }
  }

  const response = await fetch(url, {
    ...options,
    method,
    headers,
    credentials: 'include',
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong.')
  }

  return data
}

// ==========================================
// COLLAPSIBLE DARK SIDEBAR
// ==========================================

const SIDEBAR_STORAGE_KEY = 'ideahub-sidebar-collapsed'
const MOBILE_QUERY = '(max-width: 650px)'

// True on phone-sized screens. On those screens the sidebar always stays
// in its narrow icon-only form so the content next to it keeps enough room.
 function useIsMobile(){
  const canMatch =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'

  const [isMobile, setIsMobile] = useState(
    () => (canMatch ? window.matchMedia(MOBILE_QUERY).matches : false)
  )

  useEffect(() => {
    if (!canMatch) return undefined

    const mediaQuery = window.matchMedia(MOBILE_QUERY)
    const handleChange = (event) => setIsMobile(event.matches)

    setIsMobile(mediaQuery.matches)

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange)
      return () => mediaQuery.removeEventListener('change', handleChange)
    }

    mediaQuery.addListener(handleChange)
    return () => mediaQuery.removeListener(handleChange)
  }, [canMatch])

  return isMobile
}

function AppSidebar({
  user,
  onLogout,
  onShowLogin,
  activePage,
  isAdmin = false,
}) {
  const isMobile = useIsMobile()

  const [userCollapsed, setUserCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true'
    } catch {
      return false
    }
  })

  const collapsed = isMobile || userCollapsed

  function toggleSidebar() {
    const next = !userCollapsed
    setUserCollapsed(next)

    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next))
    } catch {
      // Sidebar toggle still works without localStorage.
    }
  }

  const width = collapsed ? '76px' : '250px'

  
  const sidebarStyle = {
    width,
    minWidth: width,
    maxWidth: width,
    flex: `0 0 ${width}`,
    height: 'auto',
    minHeight: '100vh',
    maxHeight: 'none',
    alignSelf: 'stretch',
    background: '#17232f',
    color: '#ffffff',
    padding: collapsed ? '24px 12px' : '24px 18px',
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
    overflow: 'visible',
    overscrollBehavior: 'auto',
    scrollbarWidth: 'thin',
    transition: 'width 0.25s ease, min-width 0.25s ease',
  }


  const linkStyle = (active) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '13px',
    padding: collapsed ? '13px 12px' : '13px 14px',
    marginBottom: '7px',
    borderRadius: '9px',
    color: active ? '#ffffff' : '#b8c3ce',
    background: active ? '#34495e' : 'transparent',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: active ? '600' : '400',
    whiteSpace: 'nowrap',
    transition: '0.2s',
  })

  const iconStyle = {
    width: '25px',
    minWidth: '25px',
    textAlign: 'center',
    fontSize: '19px',
  }

  const menuItems = [
    { label: 'Discover', icon: '⌂', path: '/', key: 'discover' },
    ...(user?.role === 'admin'
      ? [{ label: 'Admin Dashboard', icon: '▦', path: '/admin', key: 'admin' }]
      : []),
    ...(user
      ? [
          { label: 'My Ideas', icon: '▤', path: '/my-ideas', key: 'my-ideas' },
          { label: 'My Profile', icon: '♙', path: '/profile', key: 'profile' },
        ]
      : []),
  ]

  return (
    <aside
      className={`app-sidebar ${collapsed ? 'is-collapsed' : ''} ${isAdmin ? 'is-admin' : ''}`}
      style={sidebarStyle}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          marginBottom: '42px',
          minHeight: '35px',
          flexShrink: 0,
        }}
      >
        <Link
          to="/"
          style={{
            color: '#ffffff',
            textDecoration: 'none',
            fontSize: '23px',
            fontWeight: '800',
            whiteSpace: 'nowrap',
          }}
          title="IdeaHub"
        >
          {collapsed ? 'IH' : <>Idea<span style={{ color: '#68c6a5' }}>Hub.</span></>}
        </Link>

        {!isMobile && (
          <button
            type="button"
            onClick={toggleSidebar}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            style={{
              background: '#263747',
              color: '#ffffff',
              border: 'none',
              borderRadius: '7px',
              width: '30px',
              height: '30px',
              cursor: 'pointer',
              fontSize: '18px',
              flexShrink: 0,
            }}
          >
            {collapsed ? '»' : '«'}
          </button>
        )}
      </div>

      {!collapsed && (
        <p
          style={{
            color: '#8293a3',
            fontSize: '11px',
            fontWeight: '700',
            letterSpacing: '1.2px',
            margin: '0 0 14px 10px',
            flexShrink: 0,
          }}
        >
          MENU
        </p>
      )}

      <nav style={{ display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        {menuItems.map((item) => (
          <Link
            key={item.key}
            to={item.path}
            style={linkStyle(activePage === item.key)}
            title={collapsed ? item.label : ''}
          >
            <span style={iconStyle}>{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
          </Link>
        ))}

        {/* The single Submit an Idea link */}
        <Link
  to="/submit-idea"
  style={linkStyle(activePage === 'submit')}
  title={collapsed ? 'Submit an Idea' : ''}
>
  <span style={iconStyle}>＋</span>
  {!collapsed && <span>Submit an Idea</span>}
</Link>
      </nav>

      <div style={{ marginTop: 'auto', flexShrink: 0 }}>
        {!collapsed && (
          <p
            style={{
              color: '#8293a3',
              fontSize: '11px',
              fontWeight: '700',
              letterSpacing: '1.2px',
              margin: '30px 0 14px 10px',
            }}
          >
            ACCOUNT
          </p>
        )}

        {user && !collapsed && (
          <div
            style={{
              padding: '12px',
              marginBottom: '10px',
              background: '#223342',
              borderRadius: '9px',
              overflow: 'hidden',
            }}
          >
            <strong
              style={{
                display: 'block',
                fontSize: '13px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {user.full_name || user.username}
            </strong>

            {isAdmin && (
              <span style={{ color: '#68c6a5', fontSize: '11px' }}>
                Administrator
              </span>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={user ? onLogout : onShowLogin}
          title={collapsed ? (user ? 'Log out' : 'Log in') : ''}
          style={{
            ...linkStyle(false),
            width: '100%',
            border: 'none',
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <span style={iconStyle}>↪</span>
          {!collapsed && <span>{user ? 'Log out' : 'Log in'}</span>}
        </button>
      </div>
    </aside>
  )
}
// ==========================================
// LOGIN MODAL
// ==========================================


function LoginModal({ onClose, onLogin }) {
  const [isRegister, setIsRegister] = useState(false)

  const [login, setLogin] = useState('')
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(event) {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const data = await apiRequest('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, password }),
      })

      onLogin(data.user)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleRegister(event) {
    event.preventDefault()
    setLoading(true)
    setError('')

    if (password !== passwordConfirmation) {
      setError('Passwords do not match.')
      setLoading(false)
      return
    }

    try {
      await apiRequest('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          username,
          email,
          password,
          password_confirmation: passwordConfirmation,
        }),
      })

      // Log in automatically after successful registration.
      const data = await apiRequest('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          login: username,
          password,
        }),
      })

      onLogin(data.user)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function switchMode() {
    setIsRegister((previous) => !previous)
    setError('')
  }

  return (
    <div className="modal-overlay">
      <div className="auth-modal">
        <button
          className="modal-close"
          type="button"
          onClick={onClose}
        >
          ×
        </button>

        <h2>{isRegister ? 'Create your account' : 'Welcome back!'}</h2>

        <p>
          {isRegister
            ? 'Join the IdeaHub community and share your ideas.'
            : 'Log in to participate in the community.'}
        </p>

        <form onSubmit={isRegister ? handleRegister : handleLogin}>
          {isRegister ? (
            <>
              <label>Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                maxLength={150}
              />

              <label>Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a username"
                maxLength={100}
                required
              />

              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                maxLength={255}
                required
              />
            </>
          ) : (
            <>
              <label>Username or Email</label>
              <input
                type="text"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                placeholder="Enter your username or email"
                required
              />
            </>
          )}

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={isRegister ? 'At least 8 characters' : 'Enter your password'}
            minLength={isRegister ? 8 : undefined}
            required
          />

          {isRegister && (
            <>
              <label>Confirm Password</label>
              <input
                type="password"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                placeholder="Enter your password again"
                minLength={8}
                required
              />
            </>
          )}

          {error && <p className="form-error">{error}</p>}

          <button className="primary-button" type="submit" disabled={loading}>
            {loading
              ? isRegister ? 'Creating account...' : 'Logging in...'
              : isRegister ? 'Create Account' : 'Log in'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '20px' }}>
          {isRegister
            ? 'Already have an account? '
            : "Don't have an account? "}

          <button
            type="button"
            onClick={switchMode}
            style={{
              background: 'none',
              border: 'none',
              color: '#4b8f75',
              fontWeight: '700',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            {isRegister ? 'Log in' : 'Create Account'}
          </button>
        </p>
      </div>
    </div>
  )
}

// ==========================================
// DISCOVER PAGE
// ==========================================

function DiscoverPage({ user, onShowLogin, onLogout }) {
  const [ideas, setIdeas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All ideas')

  useEffect(() => {
    async function fetchIdeas() {
      try {
        const data = await apiRequest('/api/ideas')
        setIdeas(data.ideas || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchIdeas()
  }, [])

  const filteredIdeas =
    selectedCategory === 'All ideas'
      ? ideas
      : ideas.filter(
          (idea) =>
            idea.category?.toLowerCase() === selectedCategory.toLowerCase()
        )

  return (
    <div className="app">
      <AppSidebar
        user={user}
        onLogout={onLogout}
        onShowLogin={onShowLogin}
        activePage="discover"
      />

      <main className="main">
        <header className="topbar">
          <div>
            <p className="welcome">UNIVERSITY IDEAS COMMUNITY</p>
            <h1>Discover Ideas</h1>
          </div>

          {user ? (
            <div className="user-menu">
              <Link to="/profile">
                👤 &nbsp; {user.full_name || user.username}
              </Link>
              <button onClick={onLogout}>Log out</button>
            </div>
          ) : (
            <button className="profile" onClick={onShowLogin}>
              👤 &nbsp; Log in
            </button>
          )}
        </header>

        <section className="hero-banner">
          <div>
            <span className="tag">YOUR IDEAS MATTER</span>
            <h2>Big ideas start with<br />small conversations.</h2>
            <p>
              Discover projects, share your thoughts,
              and build something amazing together.
            </p>
            <button
              onClick={() =>
                document.querySelector('.feed')?.scrollIntoView({
                  behavior: 'smooth',
                })
              }
            >
              Explore ideas ↓
            </button>
          </div>
          <div className="hero-decoration">💡</div>
        </section>

        <section className="feed">
          <div className="feed-heading">
            <div>
              <h2>Explore the community</h2>
              <p>Discover what students are working on.</p>
            </div>
          </div>

          <div className="categories">
            {['All ideas', 'Technology', 'Education', 'Environment', 'Events'].map((category) => (
              <button
                key={category}
                className={selectedCategory === category ? 'selected' : ''}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {loading && (
            <div className="empty-state">
              <h3>Loading ideas...</h3>
              <p>Please wait while we load the community ideas.</p>
            </div>
          )}

          {error && (
            <div className="empty-state">
              <h3>Something went wrong</h3>
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && filteredIdeas.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">💭</div>
              <h3>
                {ideas.length === 0 ? 'Nothing here yet' : `No ${selectedCategory} ideas yet`}
              </h3>
              <p>
                {ideas.length === 0
                  ? 'Be the first to share an idea with your community!'
                  : 'Try another category to discover more ideas.'}
              </p>
              {selectedCategory !== 'All ideas' && (
                <button onClick={() => setSelectedCategory('All ideas')}>
                  View all ideas
                </button>
              )}
            </div>
          )}

          {!loading && !error && filteredIdeas.length > 0 && (
            <div className="ideas-list">
              {filteredIdeas.map((idea) => (
                <article className="idea-card" key={idea.id}>
                  <div className="idea-card-top">
                    <span className="idea-category">{idea.category}</span>
                    {idea.is_featured && <span className="featured-label">★ Featured</span>}
                  </div>

                  <h3>{idea.title}</h3>
                  <p className="idea-description">{idea.description}</p>

                  <div className="idea-author">
  <Link
    to={`/users/${encodeURIComponent(idea.user?.username || '')}`}
    style={{ textDecoration: 'none' }}
  >
    <UserAvatar user={idea.user} size={42} />
  </Link>

  <div>
    <Link
      to={`/users/${encodeURIComponent(idea.user?.username || '')}`}
      style={{ color: 'inherit', textDecoration: 'none' }}
    >
      <strong>
        {idea.user?.full_name || idea.user?.username || 'Unknown user'}
      </strong>
    </Link>

    <span>
      {new Date(idea.published_at || idea.created_at).toLocaleDateString('en-GB')}
    </span>
  </div>
</div>

                  <div className="idea-card-footer">
                    <span>♡ {idea.votes?.length || 0} votes</span>
                    <span>◯ {idea.comments?.length || 0} comments</span>
                    <Link to={`/ideas/${idea.id}`}>View idea →</Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

// ==========================================
// IDEA DETAILS PAGE
// ==========================================

function IdeaDetailsPage({ user, onShowLogin, onLogout }) {
  const { id } = useParams()

  const [idea, setIdea] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [commentText, setCommentText] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)
  const [voting, setVoting] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editingText, setEditingText] = useState('')
  const [message, setMessage] = useState('')

  async function fetchIdea() {
    try {
      const data = await apiRequest(`/api/ideas/${id}`)
      setIdea(data.idea)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setLoading(true)
    fetchIdea()
  }, [id])

  async function handleVote() {
    if (!user) {
      onShowLogin()
      return
    }

    setVoting(true)
    setMessage('')

    try {
      if (idea.has_voted) {
        await apiRequest(`/api/ideas/${id}/vote`, { method: 'DELETE' })
        setIdea((previous) => ({
          ...previous,
          has_voted: false,
          votes_count: Math.max(0, previous.votes_count - 1),
        }))
        setMessage('Your vote has been withdrawn.')
      } else {
        await apiRequest(`/api/ideas/${id}/vote`, { method: 'POST' })
        setIdea((previous) => ({
          ...previous,
          has_voted: true,
          votes_count: previous.votes_count + 1,
        }))
        setMessage('Your vote has been submitted!')
      }
    } catch (err) {
      setMessage(err.message)
    } finally {
      setVoting(false)
    }
  }

  async function handleAddComment(event) {
    event.preventDefault()

    if (!user) {
      onShowLogin()
      return
    }

    if (!commentText.trim()) return

    setSubmittingComment(true)
    setMessage('')

    try {
      await apiRequest(`/api/ideas/${id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: commentText.trim() }),
      })

      setCommentText('')
      await fetchIdea()
      setMessage('Comment added successfully!')
    } catch (err) {
      setMessage(err.message)
    } finally {
      setSubmittingComment(false)
    }
  }

  function startEditing(comment) {
    setEditingId(comment.id)
    setEditingText(comment.content)
  }

  async function handleUpdateComment(commentId) {
    if (!editingText.trim()) return

    try {
      await apiRequest(`/api/comments/${commentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: editingText.trim() }),
      })

      setEditingId(null)
      setEditingText('')
      await fetchIdea()
      setMessage('Comment updated successfully!')
    } catch (err) {
      setMessage(err.message)
    }
  }

  async function handleDeleteComment(commentId) {
    const confirmed = window.confirm('Are you sure you want to delete this comment?')
    if (!confirmed) return

    try {
      await apiRequest(`/api/comments/${commentId}`, { method: 'DELETE' })
      await fetchIdea()
      setMessage('Comment deleted successfully!')
    } catch (err) {
      setMessage(err.message)
    }
  }

  if (loading) {
    return <main className="details-loading"><p>Loading idea...</p></main>
  }

  if (error || !idea) {
    return (
      <main className="details-loading">
        <h2>Unable to load idea</h2>
        <p>{error || 'Idea not found.'}</p>
        <Link to="/">← Back to Discover</Link>
      </main>
    )
  }

  return (
    <div className="app">
      <AppSidebar
        user={user}
        onLogout={onLogout}
        onShowLogin={onShowLogin}
        activePage="discover"
      />

      <main className="main details-main">
        <header className="topbar">
          <div>
            <p className="welcome">IDEAHUB COMMUNITY</p>
            <h1>Idea Details</h1>
          </div>

          {user ? (
            <div className="user-menu">
              <Link to="/profile">👤 {user.full_name || user.username}</Link>
              <button onClick={onLogout}>Log out</button>
            </div>
          ) : (
            <button className="profile" onClick={onShowLogin}>👤 &nbsp; Log in</button>
          )}
        </header>

        <Link className="back-link" to="/">← Back to Discover</Link>

        <section className="details-content">
          <article className="idea-card details-card">
            <div className="idea-card-top">
              <span className="idea-category">{idea.category}</span>
              {idea.is_featured && <span className="featured-label">★ Featured</span>}
            </div>

            <h1 className="details-title">{idea.title}</h1>
            <p className="details-description">{idea.description}</p>

            <div className="idea-author details-author">
              <div className="author-avatar">
                {(idea.user?.full_name || idea.user?.username || 'U').charAt(0).toUpperCase()}
              </div>
              <div>
                <strong>{idea.user?.full_name || idea.user?.username || 'Unknown user'}</strong>
                <span>
                  Published on {new Date(idea.published_at || idea.created_at).toLocaleDateString('en-GB')}
                </span>
              </div>
            </div>

            <div className="details-actions">
              <button
                className={idea.has_voted ? 'vote-button voted' : 'vote-button'}
                onClick={handleVote}
                disabled={voting}
              >
                {voting ? 'Please wait...' : idea.has_voted ? '♥ Remove vote' : '♡ Vote for this idea'}
              </button>
              <span className="vote-count">{idea.votes_count || 0} votes</span>
            </div>
          </article>

          {message && <div className="details-message">{message}</div>}

          <section className="comments-section">
            <div className="comments-heading">
              <h2>Discussion</h2>
              <span>{idea.comments?.length || 0} comments</span>
            </div>

            <form className="comment-form" onSubmit={handleAddComment}>
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={user ? 'Share your thoughts about this idea...' : 'Log in to join the discussion...'}
                rows="3"
                disabled={!user}
              />

              {user ? (
                <button
                  className="primary-button comment-submit"
                  disabled={submittingComment || !commentText.trim()}
                >
                  {submittingComment ? 'Posting...' : 'Post comment'}
                </button>
              ) : (
                <button
                  type="button"
                  className="primary-button comment-submit"
                  onClick={onShowLogin}
                >
                  Log in to comment
                </button>
              )}
            </form>

            <div className="comments-list">
              {idea.comments?.length > 0 ? (
                idea.comments.map((comment) => (
                  <article className="comment-card" key={comment.id}>
                    <div className="comment-avatar">
                      {(comment.user?.full_name || comment.user?.username || 'U').charAt(0).toUpperCase()}
                    </div>

                    <div className="comment-body">
                      <div className="comment-top">
                        <strong>{comment.user?.full_name || comment.user?.username || 'Unknown user'}</strong>
                        <span>{new Date(comment.created_at).toLocaleDateString('en-GB')}</span>
                      </div>

                      {editingId === comment.id ? (
                        <div className="edit-comment-form">
                          <textarea
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            rows="3"
                          />
                          <div className="comment-controls">
                            <button
                              onClick={() => handleUpdateComment(comment.id)}
                              disabled={!editingText.trim()}
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              className="cancel-edit"
                              onClick={() => setEditingId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p>{comment.content}</p>
                      )}

                      {user && user.id === comment.user_id && editingId !== comment.id && (
                        <div className="comment-controls">
                          <button onClick={() => startEditing(comment)}>Edit</button>
                          <button
                            className="delete-comment"
                            onClick={() => handleDeleteComment(comment.id)}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                ))
              ) : (
                <div className="no-comments">
                  <span>💬</span>
                  <h3>No comments yet</h3>
                  <p>Be the first to share your thoughts!</p>
                </div>
              )}
            </div>
          </section>
        </section>
      </main>
    </div>
  )
}

// ==========================================
// SUBMIT IDEA PAGE
// ==========================================

function SubmitIdeaPage({ user, onShowLogin, onLogout }) {
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Technology')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    if (!user) {
      onShowLogin()
      return
    }

    setLoading(true)
    setError('')

    try {
      await apiRequest('/api/ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, category }),
      })
      setSuccess(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <main className="details-loading">
        <h2>Login required</h2>
        <p>You need to log in before submitting an idea.</p>
        <button className="primary-button" onClick={onShowLogin}>Log in</button>
      </main>
    )
  }

  return (
    <div className="app">
      <AppSidebar
        user={user}
        onLogout={onLogout}
        onShowLogin={onShowLogin}
        activePage="submit"
      />

      <main className="main details-main">
        <header className="topbar">
          <div>
            <p className="welcome">SHARE YOUR CREATIVITY</p>
            <h1>Submit an Idea</h1>
          </div>
          <div className="user-menu">
            <Link to="/profile">👤 {user.full_name || user.username}</Link>
            <button onClick={onLogout}>Log out</button>
          </div>
        </header>

        <Link className="back-link" to="/">← Back to Discover</Link>

        <section className="details-content">
          <article className="idea-card details-card">
            {success ? (
              <div className="empty-state">
                <h2>Idea submitted successfully!</h2>
                <p>
                  Your idea is now waiting for admin approval.
                  It will appear in Discover after approval.
                </p>
                <button className="primary-button" onClick={() => navigate('/my-ideas')}>
                  View my ideas
                </button>
              </div>
            ) : (
              <>
                <h2>Share your idea with the community</h2>
                <p>Tell other students about your project or idea.</p>

                <form onSubmit={handleSubmit} className="submit-idea-form">
                  <label>Idea title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Give your idea a clear title"
                    maxLength="255"
                    required
                  />

                  <label>Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} required>
                    <option value="Technology">Technology</option>
                    <option value="Education">Education</option>
                    <option value="Environment">Environment</option>
                    <option value="Events">Events</option>
                    <option value="Health">Health</option>
                    <option value="Business">Business</option>
                    <option value="Other">Other</option>
                  </select>

                  <label>Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your idea, what problem it solves, and how it could work..."
                    rows="6"
                    required
                  />

                  {error && <p className="form-error">{error}</p>}

                  <button className="primary-button" type="submit" disabled={loading}>
                    {loading ? 'Submitting...' : 'Submit idea'}
                  </button>
                </form>
              </>
            )}
          </article>
        </section>
      </main>
    </div>
  )
}

// ==========================================
// MY IDEAS PAGE
// ==========================================

function MyIdeasPage({ user, onLogout, onShowLogin }) {
  const [ideas, setIdeas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function fetchMyIdeas() {
    setLoading(true)
    setError('')

    try {
      const data = await apiRequest('/api/my-ideas')
      setIdeas(data.ideas || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) {
      fetchMyIdeas()
    } else {
      setLoading(false)
    }
  }, [user])

  function getIdeaStatus(idea) {
    if (idea.status) {
      return idea.status.charAt(0).toUpperCase() + idea.status.slice(1)
    }
    if (idea.is_approved === true) return 'Approved'
    if (idea.is_approved === false) return 'Pending'
    return 'Submitted'
  }

  if (!user) {
    return (
      <main className="details-loading">
        <h2>Login required</h2>
        <p>Please log in to view your ideas.</p>
        <button className="primary-button" onClick={onShowLogin}>Log in</button>
      </main>
    )
  }

  return (
    <div className="app">
      <AppSidebar
        user={user}
        onLogout={onLogout}
        onShowLogin={onShowLogin}
        activePage="my-ideas"
      />

      <main className="main">
        <header className="topbar">
          <div>
            <p className="welcome">YOUR CONTRIBUTIONS</p>
            <h1>My Ideas</h1>
          </div>
          <div className="user-menu">
            <Link to="/profile">👤 {user.full_name || user.username}</Link>
            <button onClick={onLogout}>Log out</button>
          </div>
        </header>

        <section className="feed">
          <div className="feed-heading">
            <div>
              <h2>Your submissions</h2>
              <p>Track the ideas you have shared with the community.</p>
            </div>
            <Link to="/submit-idea" className="primary-button">+ Submit an idea</Link>
          </div>

          {loading && <div className="empty-state"><h3>Loading your ideas...</h3></div>}

          {error && (
            <div className="empty-state">
              <h3>Unable to load your ideas</h3>
              <p>{error}</p>
              <button onClick={fetchMyIdeas}>Try again</button>
            </div>
          )}

          {!loading && !error && ideas.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">💡</div>
              <h3>You haven't submitted any ideas yet.</h3>
              <p>Share your first idea with the community!</p>
              <Link to="/submit-idea" className="primary-button">Submit your first idea</Link>
            </div>
          )}

          {!loading && !error && ideas.length > 0 && (
            <div className="ideas-list">
              {ideas.map((idea) => (
                <article className="idea-card" key={idea.id}>
                  <div className="idea-card-top">
                    <span className="idea-category">{idea.category}</span>
                    <span className="idea-status">{getIdeaStatus(idea)}</span>
                  </div>
                  <h3>{idea.title}</h3>
                  <p className="idea-description">{idea.description}</p>
                  <div className="idea-card-footer">
                    <span>
                      Submitted: {new Date(idea.created_at).toLocaleDateString('en-GB')}
                    </span>
                    {getIdeaStatus(idea).toLowerCase() === 'approved' && (
                      <Link to={`/ideas/${idea.id}`}>View idea →</Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
function UserAvatar({ user, size = 44 }) {
  const initial = (
    user?.full_name || user?.username || 'U'
  ).charAt(0).toUpperCase()

  return (
    <div
      style={{
        width: size,
        height: size,
        minWidth: size,
        borderRadius: '50%',
        overflow: 'hidden',
        background: '#dceee6',
        color: '#34765c',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: '700',
        fontSize: size * 0.42,
      }}
    >
      {user?.avatar_url ? (
        <img
          src={user.avatar_url}
          alt={user.username || 'User'}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      ) : (
        initial
      )}
    </div>
  )
}
// ==========================================
// PROFILE PAGE
// ==========================================


function ProfilePage({ user, setUser, onLogout, onShowLogin }) {
  const [fullName, setFullName] = useState(user?.full_name || '')
  const [bio, setBio] = useState(user?.bio || '')
  const [loading, setLoading] = useState(false)
  const [avatarLoading, setAvatarLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    setFullName(user?.full_name || '')
    setBio(user?.bio || '')
  }, [user])

  async function handleUpdateProfile(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const data = await apiRequest('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName, bio }),
      })

      if (data.user) setUser(data.user)

      setMessage('Profile updated successfully!')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleAvatarUpload(event) {
    const file = event.target.files?.[0]
    if (!file) return

    setAvatarLoading(true)
    setError('')
    setMessage('')

    try {
      const formData = new FormData()
      formData.append('avatar', file)

      const data = await apiRequest('/api/profile/avatar', {
        method: 'POST',
        body: formData,
      })

      if (data.user) setUser(data.user)

      setMessage('Profile photo updated successfully!')
    } catch (err) {
      setError(err.message)
    } finally {
      setAvatarLoading(false)
      event.target.value = ''
    }
  }

  if (!user) {
    return (
      <main className="details-loading">
        <h2>Login required</h2>
        <button className="primary-button" onClick={onShowLogin}>
          Log in
        </button>
        <Link to="/">Back to Discover</Link>
      </main>
    )
  }

  return (
    <div className="app">
      <AppSidebar
        user={user}
        onLogout={onLogout}
        onShowLogin={onShowLogin}
        activePage="profile"
      />

      <main className="main details-main">
        <header className="topbar">
          <div>
            <p className="welcome">YOUR ACCOUNT</p>
            <h1>My Profile</h1>
          </div>

          <div className="user-menu">
            <Link to={`/users/${encodeURIComponent(user.username)}`}>
              View public profile →
            </Link>
            <button onClick={onLogout}>Log out</button>
          </div>
        </header>

        <Link className="back-link" to="/">← Back to Discover</Link>

        <section className="details-content">
          <article className="idea-card details-card">
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '20px',
              marginBottom: '25px',
              flexWrap: 'wrap',
            }}>
              <UserAvatar user={user} size={100} />

              <div>
                <h2 style={{ marginBottom: '5px' }}>
                  {user.full_name || user.username}
                </h2>
                <p>@{user.username}</p>

                <label
                  htmlFor="avatar-upload"
                  className="primary-button"
                  style={{
                    display: 'inline-block',
                    cursor: 'pointer',
                    marginTop: '8px',
                  }}
                >
                  {avatarLoading ? 'Uploading...' : 'Change profile photo'}
                </label>

                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarUpload}
                  disabled={avatarLoading}
                  style={{ display: 'none' }}
                />

                <p style={{ fontSize: '12px', marginTop: '7px' }}>
                  JPG, PNG or WEBP. Maximum size: 2 MB.
                </p>
              </div>
            </div>

            <h2>Edit your profile</h2>
            <p>Update the information displayed on your account.</p>

            <form className="submit-idea-form" onSubmit={handleUpdateProfile}>
              <label>Username</label>
              <input type="text" value={user.username || ''} disabled />

              <label>Email</label>
              <input type="email" value={user.email || ''} disabled />

              <label>Full name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                maxLength="150"
              />

              <label>Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows="5"
                maxLength="500"
                placeholder="Tell the community a little about yourself..."
              />

              {error && <p className="form-error">{error}</p>}
              {message && <div className="details-message">{message}</div>}

              <button className="primary-button" type="submit" disabled={loading}>
                {loading ? 'Saving...' : 'Save changes'}
              </button>
            </form>
          </article>
        </section>
      </main>
    </div>
  )
}

function PublicProfilePage({ user, onLogout, onShowLogin }) {
  const { username } = useParams()

  const [profile, setProfile] = useState(null)
  const [ideas, setIdeas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function fetchProfile() {
      setLoading(true)
      setError('')
      setProfile(null)
      setIdeas([])

      try {
        const data = await apiRequest(
          `/api/profile/${encodeURIComponent(username)}`
        )

        if (!cancelled) {
          setProfile(data.user)
          setIdeas(data.ideas || [])
        }
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchProfile()

    return () => {
      cancelled = true
    }
  }, [username])

  return (
    <div className="app">
      <AppSidebar
        user={user}
        onLogout={onLogout}
        onShowLogin={onShowLogin}
        activePage=""
      />

      <main className="main details-main">
        <header className="topbar">
          <div>
            <p className="welcome">IDEAHUB COMMUNITY</p>
            <h1>User Profile</h1>
          </div>

          {user ? (
            <Link to="/profile">My Profile</Link>
          ) : (
            <button className="profile" onClick={onShowLogin}>
              Log in
            </button>
          )}
        </header>

        <Link className="back-link" to="/">← Back to Discover</Link>

        {loading && (
          <div className="empty-state">
            <h3>Loading profile...</h3>
          </div>
        )}

        {error && (
          <div className="empty-state">
            <h3>Unable to load profile</h3>
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && profile && (
          <>
            <section className="details-content">
              <article className="idea-card details-card">
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '20px',
                  flexWrap: 'wrap',
                }}>
                  <UserAvatar user={profile} size={100} />

                  <div>
                    <h2>{profile.full_name || profile.username}</h2>
                    <p>@{profile.username}</p>
                    <p>{profile.bio || 'No bio added yet.'}</p>
                    <span style={{ fontSize: '13px', color: '#8293a3' }}>
                      Joined {profile.created_at
                        ? new Date(profile.created_at).toLocaleDateString('en-GB')
                        : ''}
                    </span>
                  </div>
                </div>
              </article>
            </section>

            <section className="feed">
              <div className="feed-heading">
                <div>
                  <h2>Ideas by {profile.full_name || profile.username}</h2>
                  <p>{ideas.length} published ideas</p>
                </div>
              </div>

              {ideas.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">💡</div>
                  <h3>No published ideas yet</h3>
                  <p>This user hasn't shared any approved ideas.</p>
                </div>
              ) : (
                <div className="ideas-list">
                  {ideas.map((idea) => (
                    <article className="idea-card" key={idea.id}>
                      <div className="idea-card-top">
                        <span className="idea-category">{idea.category}</span>
                        {idea.is_featured && (
                          <span className="featured-label">★ Featured</span>
                        )}
                      </div>

                      <h3>{idea.title}</h3>
                      <p className="idea-description">{idea.description}</p>

                      <div className="idea-card-footer">
                        <span>
                          ♡ {idea.votes_count || 0} votes
                        </span>
                        <Link to={`/ideas/${idea.id}`}>View idea →</Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  )
}


// ==========================================
// ADMIN DASHBOARD
// ==========================================

function AdminDashboard({ user, authLoading, onLogout, onShowLogin }) {
  const [pendingIdeas, setPendingIdeas] = useState([])
  const [approvedIdeas, setApprovedIdeas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [processingId, setProcessingId] = useState(null)
  const [rejectionIdea, setRejectionIdea] = useState(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [deletingComment, setDeletingComment] = useState(null)

  async function loadDashboard() {
    setLoading(true)
    setError('')

    try {
      const [pendingData, approvedData] = await Promise.all([
        apiRequest('/api/admin/ideas/pending'),
        apiRequest('/api/ideas'),
      ])

      setPendingIdeas(pendingData.ideas || [])
      setApprovedIdeas(approvedData.ideas || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user?.role === 'admin') {
      loadDashboard()
    } else {
      setLoading(false)
    }
  }, [user])

  async function handleAction(id, action, reason = '') {
    setProcessingId(id)
    setError('')
    setMessage('')

    try {
      const options = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      }

      if (action === 'reject') {
        options.body = JSON.stringify({ rejection_reason: reason })
      }

      if (action === 'unfeature') {
        options.method = 'DELETE'
      }

      const endpointAction = action === 'unfeature' ? 'feature' : action

      await apiRequest(`/api/admin/ideas/${id}/${endpointAction}`, options)

      setMessage('Action completed successfully.')
      await loadDashboard()
      return true
    } catch (err) {
      setError(err.message)
      return false
    } finally {
      setProcessingId(null)
    }
  }

  function rejectIdea(idea) {
    setRejectionIdea(idea)
    setRejectionReason('')
    setError('')
  }

  async function confirmRejection() {
    if (!rejectionIdea || processingId !== null) return

    if (!rejectionReason.trim()) {
      setError('Please enter a rejection reason.')
      return
    }

    const success = await handleAction(
      rejectionIdea.id,
      'reject',
      rejectionReason.trim()
    )

    if (success) {
      setRejectionIdea(null)
      setRejectionReason('')
    }
  }

  function handleAdminDeleteComment(comment) {
    setDeletingComment(comment)
    setError('')
  }
  
  async function confirmAdminDeleteComment() {
    if (!deletingComment || processingId !== null) return
  
    setProcessingId(deletingComment.id)
    setError('')
    setMessage('')
  
    try {
      await apiRequest(
        `/api/admin/comments/${deletingComment.id}`,
        { method: 'DELETE' }
      )
  
      setDeletingComment(null)
      setMessage('Comment deleted successfully.')
      await loadDashboard()
    } catch (err) {
      setError(err.message)
    } finally {
      setProcessingId(null)
    }
  }
  if (authLoading) {
    return <div className="admin-loading">Checking account...</div>
  }

  if (!user) {
    return (
      <div className="admin-loading">
        <h2>Login required</h2>
        <button className="primary-button" onClick={onShowLogin}>Log in</button>
        <Link to="/">Back to Discover</Link>
      </div>
    )
  }

  if (user.role !== 'admin') {
    return (
      <div className="admin-loading">
        <h2>Access denied</h2>
        <p>Only administrators can access this page.</p>
        <Link to="/">Back to Discover</Link>
      </div>
    )
  }

  const allComments = approvedIdeas.flatMap((idea) =>
    (idea.comments || []).map((comment) => ({
      ...comment,
      ideaTitle: idea.title,
      ideaId: idea.id,
    }))
  )

  return (
    <div className="admin-page">
      <AppSidebar
        user={user}
        onLogout={onLogout}
        onShowLogin={onShowLogin}
        activePage="admin"
        isAdmin={true}
      />

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <p className="welcome">IDEAHUB MANAGEMENT</p>
            <h1>Admin Dashboard</h1>
            <p>Manage submissions and moderate the community.</p>
          </div>
          <div>
            <Link to="/" className="admin-back-link">View community →</Link>
            <button onClick={onLogout}>Log out</button>
          </div>
        </header>

        {error && <div className="admin-alert error">{error}</div>}
        {message && <div className="admin-alert success">{message}</div>}

        {loading ? (
          <div className="admin-loading">Loading dashboard...</div>
        ) : (
          <>
            <section className="admin-stats">
              <article className="admin-stat">
                <span>Total approved ideas</span>
                <strong>{approvedIdeas.length}</strong>
              </article>
              <article className="admin-stat">
                <span>Pending submissions</span>
                <strong>{pendingIdeas.length}</strong>
              </article>
              <article className="admin-stat">
                <span>Featured ideas</span>
                <strong>{approvedIdeas.filter((idea) => idea.is_featured).length}</strong>
              </article>
              <article className="admin-stat">
                <span>Total comments</span>
                <strong>{allComments.length}</strong>
              </article>
            </section>

            <section className="admin-section">
              <div className="admin-section-heading">
                <div>
                  <h2>Pending Ideas</h2>
                  <p>Review submissions waiting for approval.</p>
                </div>
                <span className="admin-count">{pendingIdeas.length}</span>
              </div>

              {pendingIdeas.length === 0 ? (
                <div className="admin-empty">
                  <h3>All caught up!</h3>
                  <p>There are no pending ideas right now.</p>
                </div>
              ) : (
                <div className="admin-ideas-list">
                  {pendingIdeas.map((idea) => (
                    <article className="admin-idea-card" key={idea.id}>
                      <span className="idea-category">{idea.category}</span>
                      <h3>{idea.title}</h3>
                      <p>{idea.description}</p>
                      <span className="admin-author">
                        Submitted by: {idea.user?.full_name || idea.user?.username || 'Unknown'}
                      </span>

                      <div className="admin-actions">
                        <button
                          className="admin-approve"
                          disabled={processingId === idea.id}
                          onClick={() => handleAction(idea.id, 'approve')}
                        >
                          Approve
                        </button>
                        <button
                          className="admin-reject"
                          disabled={processingId === idea.id}
                          onClick={() => rejectIdea(idea)}
                        >
                          Reject
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="admin-section">
              <div className="admin-section-heading">
                <div>
                  <h2>Approved Ideas</h2>
                  <p>Feature or archive published ideas.</p>
                </div>
                <span className="admin-count">{approvedIdeas.length}</span>
              </div>

              {approvedIdeas.length === 0 ? (
                <div className="admin-empty"><p>No approved ideas yet.</p></div>
              ) : (
                <div className="admin-ideas-list">
                  {approvedIdeas.map((idea) => (
                    <article className="admin-idea-card" key={idea.id}>
                      <span className="idea-category">{idea.category}</span>
                      {idea.is_featured && <span className="featured-label">★ Featured</span>}
                      <h3>{idea.title}</h3>
                      <p>{idea.description}</p>

                      <div className="admin-actions">
                        <button
                          className="admin-feature"
                          disabled={processingId === idea.id}
                          onClick={() => handleAction(
                            idea.id,
                            idea.is_featured ? 'unfeature' : 'feature'
                          )}
                        >
                          {idea.is_featured ? 'Unfeature' : 'Feature'}
                        </button>
                        <button
                          className="admin-archive"
                          disabled={processingId === idea.id}
                          onClick={() => {
                            if (window.confirm('Archive this idea?')) {
                              handleAction(idea.id, 'archive')
                            }
                          }}
                        >
                          Archive
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="admin-section">
              <div className="admin-section-heading">
                <div>
                  <h2>Comments Moderation</h2>
                  <p>Review and delete inappropriate comments.</p>
                </div>
                <span className="admin-count">{allComments.length}</span>
              </div>

              {allComments.length === 0 ? (
                <div className="admin-empty">
                  <p>There are no comments to moderate.</p>
                </div>
              ) : (
                <div className="admin-ideas-list">
                  {allComments.map((comment) => (
                    <article className="admin-idea-card" key={comment.id}>
                      <span className="admin-author">On idea: {comment.ideaTitle}</span>
                      <h3>{comment.user?.full_name || comment.user?.username || 'Unknown user'}</h3>
                      <p>{comment.content}</p>
                      <span className="admin-author">
                        {comment.created_at
                          ? new Date(comment.created_at).toLocaleDateString('en-GB')
                          : ''}
                      </span>
                      <div className="admin-actions">
                        <button
                          className="admin-reject"
                          disabled={processingId === comment.id}
                          onClick={() => handleAdminDeleteComment(comment)}
                        >
                          {processingId === comment.id ? 'Deleting...' : 'Delete comment'}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {rejectionIdea && (
          <div className="reject-modal-overlay">
            <div className="reject-modal">
              <div className="reject-modal-header">
                <h2>Reject this idea</h2>
                <button
                  type="button"
                  className="reject-close"
                  onClick={() => {
                    setRejectionIdea(null)
                    setRejectionReason('')
                    setError('')
                  }}
                >
                  ×
                </button>
              </div>

              <p>
                You are about to reject:
                <strong> {rejectionIdea.title}</strong>
              </p>

              <label htmlFor="rejection-reason">Reason for rejection</label>
              <textarea
                id="rejection-reason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Explain why this idea is being rejected..."
                rows={5}
              />

              {error && <p className="form-error">{error}</p>}

              <div className="reject-modal-actions">
                <button
                  type="button"
                  className="reject-cancel"
                  onClick={() => {
                    setRejectionIdea(null)
                    setRejectionReason('')
                    setError('')
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="reject-confirm"
                  disabled={processingId === rejectionIdea.id}
                  onClick={confirmRejection}
                >
                  {processingId === rejectionIdea.id ? 'Rejecting...' : 'Confirm Rejection'}
                </button>
              </div>
            </div>
          </div>
        )}

{deletingComment && (
  <div className="reject-modal-overlay">
    <div className="reject-modal">
      <div className="reject-modal-header">
        <h2>Delete this comment?</h2>

        <button
          type="button"
          className="reject-close"
          onClick={() => setDeletingComment(null)}
        >
          ×
        </button>
      </div>

      <p>
        Are you sure you want to permanently delete this comment?
      </p>

      <div className="admin-delete-preview">
        <strong>
          {deletingComment.user?.full_name ||
            deletingComment.user?.username ||
            'Unknown user'}
        </strong>

        <p>{deletingComment.content}</p>
      </div>

      <div className="reject-modal-actions">
        <button
          type="button"
          className="reject-cancel"
          onClick={() => setDeletingComment(null)}
          disabled={processingId !== null}
        >
          Cancel
        </button>

        <button
          type="button"
          className="admin-reject"
          onClick={confirmAdminDeleteComment}
          disabled={processingId === deletingComment.id}
        >
          {processingId === deletingComment.id
            ? 'Deleting...'
            : 'Delete comment'}
        </button>
      </div>
    </div>
  </div>
)}
      </main>
    </div>
  )
}

// ==========================================
// MAIN APP
// ==========================================

function App() {
  const [user, setUser] = useState(null)
  const [showLogin, setShowLogin] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    async function checkUser() {
      try {
        const data = await apiRequest('/api/me')
        setUser(data.user)
      } catch (err) {
        setUser(null)
      } finally {
        setAuthLoading(false)
      }
    }

    checkUser()
  }, [])

  async function handleLogout() {
    try {
      await apiRequest('/api/logout', { method: 'POST' })
      setUser(null)
    } catch (err) {
      alert(err.message)
    }
  }

  const showLoginModal = () => setShowLogin(true)

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={
            <DiscoverPage
              user={user}
              onShowLogin={showLoginModal}
              onLogout={handleLogout}
            />
          }
        />

        <Route
          path="/ideas/:id"
          element={
            <IdeaDetailsPage
              user={user}
              onShowLogin={showLoginModal}
              onLogout={handleLogout}
            />
          }
        />

        <Route
          path="/submit-idea"
          element={
            <SubmitIdeaPage
              user={user}
              onShowLogin={showLoginModal}
              onLogout={handleLogout}
            />
          }
        />

        <Route
          path="/my-ideas"
          element={
            <MyIdeasPage
              user={user}
              onLogout={handleLogout}
              onShowLogin={showLoginModal}
            />
          }
        />

        <Route
          path="/profile"
          element={
            <ProfilePage
              user={user}
              setUser={setUser}
              onLogout={handleLogout}
              onShowLogin={showLoginModal}
            />
          }
        />
        <Route
  path="/users/:username"
  element={
    <PublicProfilePage
      user={user}
      onLogout={handleLogout}
      onShowLogin={showLoginModal}
    />
  }
/>

        <Route
          path="/admin"
          element={
            <AdminDashboard
              user={user}
              authLoading={authLoading}
              onLogout={handleLogout}
              onShowLogin={showLoginModal}
            />
          }
        />
      </Routes>

      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
          onLogin={setUser}
        />
      )}
    </>
  )
}

export default App