import { useState } from 'react'
import './App.css'

function App() {
  const [posts, setPosts] = useState([])
  const [status, setStatus] = useState('Click "Load API Data" to fetch posts')

  const loadApiData = async () => {
    try {
      setStatus('Loading...')
      const response = await fetch('https://jsonplaceholder.typicode.com/posts?_limit=5')
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }
      const data = await response.json()
      setPosts(data)
      setStatus(
        navigator.onLine
          ? 'Loaded from network (and cached by service worker)'
          : 'Loaded from cache while offline',
      )
    } catch (error) {
      setStatus('Unable to fetch data. Please load once online to prime cache.')
    }
  }

  return (
    <main className="app">
      <h1>Experiment 3: React PWA</h1>
      <p className="subtitle">
        Includes web app manifest, installability metadata, static offline caching, and runtime
        API caching.
      </p>

      <section className="card">
        <h2>API Runtime Cache Demo</h2>
        <p>
          Click once while online to cache API responses. Then turn off network and click again to
          read from cache.
        </p>
        <button onClick={loadApiData}>Load API Data</button>
        <p className="status">{status}</p>
        <ul>
          {posts.map((post) => (
            <li key={post.id}>{post.title}</li>
          ))}
        </ul>
      </section>
    </main>
  )
}

export default App
