
import { useState } from 'react'
import axios from 'axios'
import Dashboard from './Dashboard'

const API_URL = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/accounts`

function App() {

  const [isLogin, setIsLogin] = useState(true)

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'candidate',
  })

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem('user') || 'null')
  )

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setMessage('')
    setError('')

    try {

      const endpoint = isLogin ? 'login/' : 'register/'

      const payload = isLogin
        ? {
            username: formData.username,
            password: formData.password,
          }
        : formData

      const response = await axios.post(
        `${API_URL}/${endpoint}`,
        payload
      )

      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))

      setUser(response.data.user)
      setMessage(response.data.message)

    } catch (err) {

      const data = err.response?.data

      if (data) {
        const messages = Object.entries(data).map(([field, value]) => {
          const detail = Array.isArray(value)
            ? value.join(' ')
            : typeof value === 'string'
              ? value
              : JSON.stringify(value)

          return `${field}: ${detail}`
        })

        setError(messages.join(' | '))

      } else {
        setError('Unable to connect to the server.')
      }
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    setUser(null)
    setMessage('')
    setError('')
  }

  if (user) {
    return (
      <Dashboard
        user={user}
        onLogout={handleLogout}
      />
    )
  }

  return (
    <div className="auth-background">

      <div className="container min-vh-100 d-flex justify-content-center align-items-center py-5">

        <div className="card shadow-lg border-0 auth-card">

          <div className="card-body p-4 p-md-5">

            <div className="text-center mb-4">
              <h1 className="brand-name">SkillProof</h1>

              <p className="text-muted">
                Prove your skills. Build your future.
              </p>
            </div>

            <div className="btn-group w-100 mb-4">

              <button
                className={`btn ${
                  isLogin ? 'btn-primary' : 'btn-outline-primary'
                }`}
                onClick={() => {
                  setIsLogin(true)
                  setError('')
                  setMessage('')
                }}
              >
                Login
              </button>

              <button
                className={`btn ${
                  !isLogin ? 'btn-primary' : 'btn-outline-primary'
                }`}
                onClick={() => {
                  setIsLogin(false)
                  setError('')
                  setMessage('')
                }}
              >
                Register
              </button>

            </div>

            <h4 className="mb-3">
              {isLogin ? 'Welcome back' : 'Create your account'}
            </h4>

            {message && (
              <div className="alert alert-success">{message}</div>
            )}

            {error && (
              <div className="alert alert-danger">{error}</div>
            )}

            <form onSubmit={handleSubmit}>

              <div className="mb-3">
                <label className="form-label">Username</label>

                <input
                  type="text"
                  name="username"
                  className="form-control"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>

              {!isLogin && (
                <>
                  <div className="mb-3">
                    <label className="form-label">Email address</label>

                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Account type</label>

                    <select
                      name="role"
                      className="form-select"
                      value={formData.role}
                      onChange={handleChange}
                    >
                      <option value="candidate">Candidate</option>
                      <option value="organization">Organization</option>
                    </select>
                  </div>
                </>
              )}

              <div className="mb-4">
                <label className="form-label">Password</label>

                <input
                  type="password"
                  name="password"
                  className="form-control"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength="8"
                />
              </div>

              <button type="submit" className="btn btn-primary w-100 py-2">
                {isLogin ? 'Login to SkillProof' : 'Create Account'}
              </button>

            </form>

            <p className="text-center text-muted mt-4 mb-0 small">
              SkillProof – Practical skills. Verified potential.
            </p>

          </div>

        </div>

      </div>

    </div>
  )
}

export default App
