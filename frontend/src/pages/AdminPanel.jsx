import axios from 'axios'
import { CheckCircle2, Clock3, Inbox, Search } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import './AdminPanel.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const BOOKING_STATUSES = ['Pending', 'Under Review', 'Temporarily Held', 'Confirmed', 'Cancelled', 'Rejected']

export default function AdminPanel() {
  const [token, setToken] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [bookings, setBookings] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [error, setError] = useState('')
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [isLoadingBookings, setIsLoadingBookings] = useState(false)

  const filteredBookings = useMemo(() => {
    const query = search.trim().toLowerCase()
    return bookings.filter((booking) => {
      const matchesStatus = statusFilter === 'All statuses' || booking.status === statusFilter
      const searchableText = [
        booking.fullName,
        booking.phone,
        booking.email,
        booking.message,
        `#${booking.id}`,
      ].filter(Boolean).join(' ').toLowerCase()
      return matchesStatus && (!query || searchableText.includes(query))
    })
  }, [bookings, search, statusFilter])

  const pendingCount = bookings.filter((booking) => booking.status === 'Pending').length
  const confirmedCount = bookings.filter((booking) => booking.status === 'Confirmed').length

  const loadBookings = useCallback(async (adminToken) => {
    setIsLoadingBookings(true)
    setError('')
    try {
      const response = await axios.get(`${API_URL}/admin/bookings`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      })
      setBookings(response.data)
    } catch (requestError) {
      if (requestError.response?.status === 401) setToken('')
      setError(requestError.response?.data?.message || 'Could not load inquiries.')
    } finally {
      setIsLoadingBookings(false)
    }
  }, [])

  async function submitLogin(event) {
    event.preventDefault()
    setError('')
    setIsLoggingIn(true)
    try {
      const response = await axios.post(`${API_URL}/admin/login`, { username, password })
      setToken(response.data.token)
      setPassword('')
      await loadBookings(response.data.token)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Admin login failed.')
    } finally {
      setIsLoggingIn(false)
    }
  }

  function logout() {
    setToken('')
    setBookings([])
    setError('')
  }

  if (!token) {
    return (
      <main className="admin-page">
        <section className="admin-login-card" aria-labelledby="admin-title">
          <p className="admin-eyebrow">MULBERRY STATE</p>
          <h1 id="admin-title">Admin sign in</h1>
          <p>Sign in to view website inquiries.</p>
          <form onSubmit={submitLogin}>
            <label>
              Username
              <input
                required
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
            </label>
            <label>
              Password
              <input
                required
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            {error && <p className="admin-error" role="alert">{error}</p>}
            <button type="submit" disabled={isLoggingIn}>
              {isLoggingIn ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        </section>
      </main>
    )
  }

  return (
    <main className="admin-page">
      <section className="admin-dashboard" aria-labelledby="admin-title">
        <header className="admin-header">
          <div>
            <p className="admin-eyebrow">MULBERRY STATE</p>
            <h1 id="admin-title">Website inquiries</h1>
            <p className="admin-subtitle">Review and follow up with prospective customers.</p>
          </div>
          <div className="admin-actions">
            <button type="button" onClick={() => loadBookings(token)} disabled={isLoadingBookings}>
              {isLoadingBookings ? 'Refreshing...' : 'Refresh'}
            </button>
            <button className="admin-logout" type="button" onClick={logout}>Sign out</button>
          </div>
        </header>

        {error && <p className="admin-error" role="alert">{error}</p>}

        <section className="admin-metrics" aria-label="Inquiry overview">
          <article className="admin-metric">
            <span className="admin-metric-icon"><Inbox size={18} aria-hidden="true" /></span>
            <div>
              <p>Total inquiries</p>
              <strong>{bookings.length}</strong>
            </div>
          </article>
          <article className="admin-metric">
            <span className="admin-metric-icon admin-metric-pending"><Clock3 size={18} aria-hidden="true" /></span>
            <div>
              <p>Awaiting review</p>
              <strong>{pendingCount}</strong>
            </div>
          </article>
          <article className="admin-metric">
            <span className="admin-metric-icon admin-metric-confirmed"><CheckCircle2 size={18} aria-hidden="true" /></span>
            <div>
              <p>Confirmed</p>
              <strong>{confirmedCount}</strong>
            </div>
          </article>
        </section>

        {isLoadingBookings && bookings.length === 0 ? (
          <p className="admin-empty" role="status">Loading inquiries...</p>
        ) : bookings.length === 0 ? (
          error ? null : <p className="admin-empty">No inquiries received yet.</p>
        ) : (
          <>
            <div className="admin-toolbar">
              <label className="admin-search">
                <Search size={16} aria-hidden="true" />
                <span className="admin-visually-hidden">Search inquiries</span>
                <input
                  type="search"
                  placeholder="Search name, phone, email or message"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </label>
              <label className="admin-status-filter">
                <span className="admin-visually-hidden">Filter by inquiry status</span>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                  <option>All statuses</option>
                  {BOOKING_STATUSES.map((status) => <option key={status}>{status}</option>)}
                </select>
              </label>
              <p className="admin-result-count">
                Showing {filteredBookings.length} of {bookings.length}
              </p>
            </div>
            {filteredBookings.length === 0 ? (
              <p className="admin-empty">No inquiries match your search.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Booking</th>
                      <th scope="col">Customer</th>
                      <th scope="col">Contact</th>
                      <th scope="col">Inquiry</th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((booking) => (
                      <tr key={booking.id}>
                        <td>
                          <strong>#{booking.id}</strong>
                          <small>{new Date(booking.createdAt).toLocaleString()}</small>
                        </td>
                        <td>{booking.fullName}</td>
                        <td>
                          <a href={`tel:${booking.phone}`}>{booking.phone}</a>
                          {booking.email && <a href={`mailto:${booking.email}`}>{booking.email}</a>}
                        </td>
                        <td className="admin-inquiry-message">{booking.message || 'No message provided'}</td>
                        <td><span className="admin-status">{booking.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  )
}
