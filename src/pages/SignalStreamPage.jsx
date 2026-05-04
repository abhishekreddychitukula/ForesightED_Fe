import { useEffect } from 'react'
import { useStore } from '../store'
import { useNavigate } from 'react-router-dom'


export default function SignalStreamPage() {
  const { signals, setSignals, filters } = useStore()
  const navigate = useNavigate()


  useEffect(() => {
    const params = new URLSearchParams()

    if (filters.band) params.append('band', filters.band)
    if (filters.sector) params.append('sector', filters.sector)
    if (filters.driver) params.append('driver', filters.driver)
    if (filters.country) params.append('country', filters.country)

    const query = params.toString()
    const url = query
      ? `http://127.0.0.1:8000/api/signals?${query}`
      : `http://127.0.0.1:8000/api/signals`

    const token = localStorage.getItem('mint_token')
console.log("TOKEN:", token)
    fetch(url, {
      headers: {
        Authorization:token ? `Bearer ${token}` : '' // ✅ THIS IS CRITICAL
      }
    })
      .then(res => {
        if (res.status === 401) {
          window.location.href = '/login' // redirect manually
          return
        }
        return res.json()
      })
      .then(data => {
        if (data) setSignals(data.signals)
      })

  }, [filters])

  if (!signals.length) return <div>Loading...</div>

  return (
    <div className="page">
      <h2>Signal Stream</h2>
      {signals.map(s => (
        <div 
  key={s.id} 
  onClick={() => navigate(`/signals/${s.id}`)}
  style={{ cursor: 'pointer' }}
>
  {s.title}
</div>
      ))}
    </div>
  )
}

