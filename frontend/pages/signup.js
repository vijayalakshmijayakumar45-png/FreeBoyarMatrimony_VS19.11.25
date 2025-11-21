import { useState } from 'react'
import Link from 'next/link'

export default function Signup() {
  const [show, setShow] = useState(false)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [photo, setPhoto] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const formData = new FormData()
      formData.append('username', username)
      formData.append('email', email)
      formData.append('password', password)
      if (photo) formData.append('photo', photo)

      const res = await fetch('http://localhost:4000/api/auth/signup', {
        method: 'POST',
        body: formData
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.message || 'Signup failed')
        return
      }
      localStorage.setItem('token', data.token)
      alert('Signup successful! Token saved.')
    } catch (err) {
      setError('Network error: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0d0d0d] to-[#1b1b1b] flex items-center justify-center p-6">
      <div className="w-full max-w-md glass-card p-8">
        <h2 className="text-2xl font-bold text-white text-center">Create account</h2>
        <p className="text-center text-[#e8e7ff] mt-2 mb-6">Create your matrimonial profile in 5 seconds.</p>

        {error && <div className="bg-red-500/20 border border-red-500 text-red-200 text-sm p-3 rounded-full mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            className="w-full rounded-full px-4 py-3 bg-white/10 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-[#8b5cf6]"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            className="w-full rounded-full px-4 py-3 bg-white/10 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-[#8b5cf6]"
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <div className="relative">
            <input
              className="w-full rounded-full px-4 py-3 bg-white/10 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-[#8b5cf6]"
              placeholder="Password"
              type={show ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white text-sm"
              onClick={() => setShow(!show)}
            >
              {show ? '🙈' : '👁️'}
            </button>
          </div>
          <div className="flex items-center justify-between">
            <label className="text-sm text-white">Upload Profile Photo</label>
            <input
              type="file"
              accept="image/*"
              className="text-sm text-white"
              onChange={(e) => setPhoto(e.target.files?.[0] || null)}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#a78bfa] text-white font-semibold hover:shadow-lg transition disabled:opacity-50"
          >
            {loading ? 'Signing up...' : 'Sign Up'}
          </button>
          <p className="text-xs text-center text-white/70">
            Already have an account? <Link href="/login" className="text-[#a78bfa] hover:underline">Login</Link>
          </p>
        </form>
      </div>
    </main>
  )
}
