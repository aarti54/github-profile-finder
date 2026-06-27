import { useState, useCallback } from 'react'

const LANGUAGE_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Java: '#b07219',
  CSS: '#563d7c',
  HTML: '#e34c26',
  React: '#61dafb',
  default: '#8b8b8b',
}

function StatCard({ value, label }) {
  return (
    <div className="stat-card">
      <span className="stat-value">{value.toLocaleString()}</span>
      <span className="stat-label">{label}</span>
    </div>
  )
}

function RepoCard({ repo }) {
  const langColor = LANGUAGE_COLORS[repo.language] || LANGUAGE_COLORS.default
  return (
    <a
      href={repo.html_url}
      target="_blank"
      rel="noopener noreferrer"
      className="repo-card"
    >
      <div className="repo-header">
        <svg className="repo-icon" viewBox="0 0 16 16" fill="currentColor">
          <path d="M2 2.5A2.5 2.5 0 014.5 0h8.75a.75.75 0 01.75.75v12.5a.75.75 0 01-.75.75h-2.5a.75.75 0 010-1.5h1.75v-2h-8a1 1 0 00-.714 1.7.75.75 0 01-1.072 1.05A2.495 2.495 0 012 11.5v-9zm10.5-1V9h-8c-.356 0-.694.074-1 .208V2.5a1 1 0 011-1h8zM5 12.25v3.25a.25.25 0 00.4.2l1.45-1.087a.25.25 0 01.3 0L8.6 15.7a.25.25 0 00.4-.2v-3.25a.25.25 0 00-.25-.25h-3.5a.25.25 0 00-.25.25z" />
        </svg>
        <span className="repo-name">{repo.name}</span>
      </div>
      {repo.description && (
        <p className="repo-description">{repo.description}</p>
      )}
      <div className="repo-meta">
        {repo.language && (
          <span className="repo-language">
            <span
              className="language-dot"
              style={{ backgroundColor: langColor }}
            />
            {repo.language}
          </span>
        )}
        {repo.stargazers_count > 0 && (
          <span className="repo-stat">
            <svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14">
              <path d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.873 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z" />
            </svg>
            {repo.stargazers_count}
          </span>
        )}
        {repo.forks_count > 0 && (
          <span className="repo-stat">
            <svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14">
              <path d="M5 3.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm0 2.122a2.25 2.25 0 10-1.5 0v.878A2.25 2.25 0 005.75 8.5h1.5v2.128a2.251 2.251 0 101.5 0V8.5h1.5a2.25 2.25 0 002.25-2.25v-.878a2.25 2.25 0 10-1.5 0v.878a.75.75 0 01-.75.75h-4.5A.75.75 0 015 6.25v-.878zm3.75 7.378a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm3-8.75a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
            </svg>
            {repo.forks_count}
          </span>
        )}
      </div>
    </a>
  )
}

function SkeletonLoader() {
  return (
    <div className="skeleton-container">
      <div className="skeleton-profile">
        <div className="skeleton skeleton-avatar" />
        <div className="skeleton-info">
          <div className="skeleton skeleton-name" />
          <div className="skeleton skeleton-username" />
          <div className="skeleton skeleton-bio" />
          <div className="skeleton skeleton-bio short" />
        </div>
      </div>
      <div className="skeleton-repos">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="skeleton skeleton-repo-card" />
        ))}
      </div>
    </div>
  )
}

export default function App() {
  const [input, setInput] = useState('')
  const [profile, setProfile] = useState(null)
  const [repos, setRepos] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)

  const fetchProfile = useCallback(async () => {
    const username = input.trim()
    if (!username) return

    setLoading(true)
    setError('')
    setProfile(null)
    setRepos([])
    setSearched(true)

    try {
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${username}`),
        fetch(
          `https://api.github.com/users/${username}/repos?sort=stars&direction=desc&per_page=6`
        ),
      ])

      if (userRes.status === 404) throw new Error('User not found. Check the username and try again.')
      if (!userRes.ok) throw new Error('GitHub API limit reached. Please try again in a moment.')

      const [userData, reposData] = await Promise.all([
        userRes.json(),
        reposRes.json(),
      ])

      setProfile(userData)
      setRepos(Array.isArray(reposData) ? reposData : [])
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [input])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') fetchProfile()
  }

  const handleClear = () => {
    setInput('')
    setProfile(null)
    setRepos([])
    setError('')
    setSearched(false)
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <svg viewBox="0 0 24 24" fill="currentColor" width="32" height="32">
              <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
            </svg>
            <h1>GitHub Profile Finder</h1>
          </div>
          <p className="header-subtitle">Search any GitHub user and explore their work</p>
        </div>
      </header>

      <main className="main">
        <div className="search-wrapper">
          <div className="search-box">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <input
              id="github-search"
              type="text"
              className="search-input"
              placeholder="Enter GitHub username..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
            />
            {input && (
              <button className="clear-btn" onClick={handleClear} aria-label="Clear">
                &times;
              </button>
            )}
          </div>
          <button
            className="search-btn"
            onClick={fetchProfile}
            disabled={loading || !input.trim()}
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>

        {!searched && (
          <div className="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="64" height="64">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
            </svg>
            <h2>Find any GitHub user</h2>
            <p>Type a username above and press Search or hit Enter</p>
            <div className="suggestions">
              <span>Try: </span>
              {['torvalds', 'gaearon', 'sindresorhus'].map(name => (
                <button
                  key={name}
                  className="suggestion-chip"
                  onClick={() => { setInput(name); }}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading && <SkeletonLoader />}

        {error && (
          <div className="error-card">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="24" height="24">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {profile && !loading && (
          <div className="results">
            <div className="profile-card">
              <div className="profile-left">
                <img src={profile.avatar_url} alt={profile.login} className="avatar" />
                <a
                  href={profile.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="github-link-btn"
                >
                  View on GitHub
                </a>
              </div>
              <div className="profile-right">
                <div className="profile-names">
                  <h2 className="profile-name">{profile.name || profile.login}</h2>
                  <a
                    href={profile.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="profile-username"
                  >
                    @{profile.login}
                  </a>
                </div>
                {profile.bio && <p className="profile-bio">{profile.bio}</p>}

                <div className="stats-row">
                  <StatCard value={profile.followers} label="Followers" />
                  <StatCard value={profile.following} label="Following" />
                  <StatCard value={profile.public_repos} label="Repos" />
                  {profile.public_gists > 0 && (
                    <StatCard value={profile.public_gists} label="Gists" />
                  )}
                </div>

                <div className="profile-details">
                  {profile.company && (
                    <span className="detail-item">
                      <svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14">
                        <path d="M1.5 14.25c0 .138.112.25.25.25H4v-1.25a.75.75 0 01.75-.75h2.5a.75.75 0 01.75.75v1.25h2.25a.25.25 0 00.25-.25V1.75a.25.25 0 00-.25-.25h-8.5a.25.25 0 00-.25.25v12.5zM1.75 0h8.5C11.216 0 12 .784 12 1.75v12.5A1.75 1.75 0 0110.25 16h-8.5A1.75 1.75 0 010 14.25V1.75C0 .784.784 0 1.75 0zM3.5 6.25a.75.75 0 01.75-.75h.5a.75.75 0 010 1.5h-.5a.75.75 0 01-.75-.75zm.75 2.25h.5a.75.75 0 010 1.5h-.5a.75.75 0 010-1.5zM3.5 3.75A.75.75 0 014.25 3h.5a.75.75 0 010 1.5h-.5a.75.75 0 01-.75-.75zM7.25 5.5h.5a.75.75 0 010 1.5h-.5a.75.75 0 010-1.5zm.5 2.25a.75.75 0 010 1.5h-.5a.75.75 0 010-1.5h.5zM7.25 3h.5a.75.75 0 010 1.5h-.5a.75.75 0 010-1.5z" />
                      </svg>
                      {profile.company}
                    </span>
                  )}
                  {profile.location && (
                    <span className="detail-item">
                      <svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14">
                        <path d="M11.536 3.464a5 5 0 010 7.072L8 14.07l-3.536-3.534a5 5 0 117.072-7.072v.001zm1.06 8.132a6.5 6.5 0 10-9.192 0l3.535 3.536a1.5 1.5 0 002.122 0l3.535-3.536zM8 9a2 2 0 100-4 2 2 0 000 4z" />
                      </svg>
                      {profile.location}
                    </span>
                  )}
                  {profile.blog && (
                    <a
                      href={profile.blog.startsWith('http') ? profile.blog : `https://${profile.blog}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="detail-item detail-link"
                    >
                      <svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14">
                        <path d="M7.775 3.275a.75.75 0 001.06 1.06l1.25-1.25a2 2 0 112.83 2.83l-2.5 2.5a2 2 0 01-2.83 0 .75.75 0 00-1.06 1.06 3.5 3.5 0 004.95 0l2.5-2.5a3.5 3.5 0 00-4.95-4.95l-1.25 1.25zm-4.69 9.64a2 2 0 010-2.83l2.5-2.5a2 2 0 012.83 0 .75.75 0 001.06-1.06 3.5 3.5 0 00-4.95 0l-2.5 2.5a3.5 3.5 0 004.95 4.95l1.25-1.25a.75.75 0 00-1.06-1.06l-1.25 1.25a2 2 0 01-2.83 0z" />
                      </svg>
                      {profile.blog}
                    </a>
                  )}
                  {profile.twitter_username && (
                    <span className="detail-item">
                      <svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14">
                        <path d="M5.026 15c6.038 0 9.341-5.003 9.341-9.334 0-.14 0-.282-.006-.422A6.685 6.685 0 0016 3.542a6.658 6.658 0 01-1.889.518 3.301 3.301 0 001.447-1.817 6.533 6.533 0 01-2.087.793A3.286 3.286 0 007.875 6.03a9.325 9.325 0 01-6.767-3.429 3.289 3.289 0 001.018 4.382A3.323 3.323 0 01.64 6.575v.045a3.288 3.288 0 002.632 3.218 3.203 3.203 0 01-.865.115 3.23 3.23 0 01-.614-.057 3.283 3.283 0 003.067 2.277A6.588 6.588 0 010 13.155a9.329 9.329 0 005.026 1.474" />
                      </svg>
                      @{profile.twitter_username}
                    </span>
                  )}
                  <span className="detail-item">
                    <svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14">
                      <path d="M1.5 8a6.5 6.5 0 1113 0A6.5 6.5 0 011.5 8zM8 0a8 8 0 100 16A8 8 0 008 0zm.5 4.75a.75.75 0 00-1.5 0v3.5a.75.75 0 00.471.696l2.5 1a.75.75 0 00.557-1.392L8.5 7.742V4.75z" />
                    </svg>
                    Joined {new Date(profile.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                  </span>
                </div>
              </div>
            </div>

            {repos.length > 0 && (
              <div className="repos-section">
                <h3 className="repos-title">
                  Top Repositories
                  <span className="repos-count">{profile.public_repos} total</span>
                </h3>
                <div className="repos-grid">
                  {repos.map(repo => (
                    <RepoCard key={repo.id} repo={repo} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Built with React.js &amp; GitHub API &bull; Deployed on Vercel</p>
      </footer>
    </div>
  )
}
