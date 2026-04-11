import { useEffect, useState } from 'react'

const DAYS    = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']
const MONTHS  = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']

function getTimeString() {
  const n = new Date()
  return [n.getHours(), n.getMinutes(), n.getSeconds()]
    .map(v => String(v).padStart(2,'0')).join(':')
}

function getDateString() {
  const n = new Date()
  return `${DAYS[n.getDay()]}, ${n.getDate()} ${MONTHS[n.getMonth()]} ${n.getFullYear()}`
}

export default function Banner() {
  const [time, setTime] = useState(getTimeString)
  const [date, setDate] = useState(getDateString)

  useEffect(() => {
    const id = setInterval(() => {
      setTime(getTimeString())
      setDate(getDateString())
    }, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div style={{ position: 'relative', height: 148, flexShrink: 0, overflow: 'hidden' }}>
      {/* Imagen de fondo */}
      <img
        src="https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=1400&q=75"
        alt="Banner"
        loading="lazy"
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        onError={e => {
          (e.target as HTMLImageElement).src =
            'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1400&q=75'
        }}
      />

      {/* Gradiente overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(to bottom, rgba(15,14,13,0.1) 0%, rgba(15,14,13,0.88) 100%)',
      }} />

      {/* Título */}
      <div style={{
        position: 'absolute', bottom: 16, left: 20,
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <div style={{
          width: 8, height: 8, borderRadius: '50%',
          background: 'var(--accent)',
          boxShadow: '0 0 10px var(--accent)',
        }} />
        <h1 style={{
          fontSize: 22, fontWeight: 800,
          color: '#fff', letterSpacing: '-0.5px',
        }}>
          Student Life OS
        </h1>
      </div>

      {/* Reloj */}
      <div style={{
        position: 'absolute', bottom: 16, right: 20,
        textAlign: 'right',
      }}>
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 26, fontWeight: 600,
          color: '#fff', letterSpacing: '-1px',
          lineHeight: 1,
        }}>
          {time}
        </div>
        <div style={{
          fontSize: 11, color: 'rgba(255,255,255,0.5)',
          marginTop: 3,
        }}>
          {date}
        </div>
      </div>
    </div>
  )
}