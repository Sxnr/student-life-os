// src/components/ui/Badge.tsx

interface BadgeProps {
  children: React.ReactNode
  color?: 'green' | 'blue' | 'purple' | 'amber' | 'red' | 'cyan' | 'gray'
  size?: 'sm' | 'xs'
}

const colorMap: Record<string, string> = {
  green:  'background:rgba(132,204,22,0.12); color:#84cc16',
  blue:   'background:rgba(96,165,250,0.12); color:#60a5fa',
  purple: 'background:rgba(167,139,250,0.12); color:#a78bfa',
  amber:  'background:rgba(251,191,36,0.12); color:#fbbf24',
  red:    'background:rgba(248,113,113,0.12); color:#f87171',
  cyan:   'background:rgba(34,211,238,0.12); color:#22d3ee',
  gray:   'background:rgba(120,116,112,0.15); color:#7a7874',
}

export default function Badge({ children, color = 'gray', size = 'sm' }: BadgeProps) {
  const fontSize = size === 'xs' ? '10px' : '11px'
  const padding  = size === 'xs' ? '2px 5px' : '2px 7px'

  return (
    <span
      style={{
        display: 'inline-block',
        fontSize,
        fontWeight: 600,
        padding,
        borderRadius: 'var(--radius-sm)',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        ...(Object.fromEntries(
          colorMap[color].split(';').map(s => {
            const [k, v] = s.split(':')
            return [k?.trim().replace(/-([a-z])/g, (_,c)=>c.toUpperCase()), v?.trim()]
          }).filter(([k]) => k)
        ))
      }}
    >
      {children}
    </span>
  )
}