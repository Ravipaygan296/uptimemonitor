import { useState, useEffect } from 'react'
import { fetchUrls, addUrl, deleteUrl } from './api.js'

function App() {
  const [urls, setUrls] = useState([])
  const [newUrl, setNewUrl] = useState('')
  const [newName, setNewName] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    try {
      setLoading(true)
      const data = await fetchUrls()
      setUrls(data)
      setError('')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    const timer = setInterval(load, 10000)
    return () => clearInterval(timer)
  }, [])

  async function handleAdd(e) {
    e.preventDefault()
    if (!newUrl) return
    try {
      await addUrl(newUrl, newName || undefined)
      setNewUrl('')
      setNewName('')
      load()
    } catch (e) {
      setError(e.message)
    }
  }

  async function handleDelete(id) {
    if (!confirm('remove this url?')) return
    try {
      await deleteUrl(id)
      load()
    } catch (e) {
      setError(e.message)
    }
  }

  function fmtTime(iso) {
    if (!iso) return 'never'
    const d = new Date(iso)
    return d.toLocaleTimeString() + ' ' + d.toLocaleDateString()
  }

  function statusColor(status) {
    if (status === 'up') return 'bg-green-500'
    if (status === 'down') return 'bg-red-500'
    return 'bg-gray-400'
  }

  function statusTextColor(status) {
    if (status === 'up') return 'text-green-600'
    if (status === 'down') return 'text-red-600'
    return 'text-gray-400'
  }

  return (
    <div className="min-h-screen p-6 max-w-4xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Uptime Monitor</h1>
        <p className="text-gray-500 mt-1">keep an eye on your stuff</p>
      </header>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleAdd} className="mb-8 flex flex-col sm:flex-row gap-3">
        <input
          type="url"
          placeholder="https://example.com"
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          required
          className="flex-1 px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="text"
          placeholder="label (optional)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="sm:w-48 px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          Add
        </button>
      </form>

      {loading && urls.length === 0 ? (
        <div className="text-gray-500">loading...</div>
      ) : urls.length === 0 ? (
        <div className="text-gray-500">no urls yet. add one above.</div>
      ) : (
        <div className="space-y-3">
          {urls.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between p-4 bg-white rounded-lg shadow border border-gray-100"
            >
              <div className="flex items-center gap-4">
                <span
                  className={`w-3 h-3 rounded-full ${statusColor(u.last_status)}`}
                  title={u.last_status}
                />
                <div>
                  <div className="font-medium text-gray-900">
                    {u.name || u.url}
                  </div>
                  <div className="text-sm text-gray-500">{u.url}</div>
                  <div className="text-xs text-gray-400 mt-1">
                    last checked: {fmtTime(u.last_checked_at)}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  {u.last_response_time_ms !== null && u.last_response_time_ms !== undefined && (
                    <div className="text-sm font-semibold text-gray-700">
                      {u.last_response_time_ms} ms
                    </div>
                  )}
                  <div className={`text-xs font-medium ${statusTextColor(u.last_status)}`}>
                    {u.last_status.toUpperCase()}
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(u.id)}
                  className="px-3 py-1 text-sm text-red-600 border border-red-200 rounded hover:bg-red-50 transition"
                >
                  remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default App
