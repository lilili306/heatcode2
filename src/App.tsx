import { useState } from 'react'
import Loading from './components/Loading'
import Home from './components/Home'

export default function App() {
  const [isLoading, setIsLoading] = useState(true)

  return (
    <div style={{ margin: 0, padding: 0, width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative' }}>
      <Home />
      {isLoading && (
        <Loading onComplete={() => setIsLoading(false)} />
      )}
    </div>
  )
}