'use client'

interface AuraBarProps {
  aura: number
  maxAura?: number
  showLabel?: boolean
}

export function AuraBar({ aura, maxAura = 100, showLabel = true }: AuraBarProps) {
  // Calculate percentage (handle negative aura)
  const percentage = aura < 0 ? 0 : Math.min((aura / maxAura) * 100, 100)
  
  // Determine color based on aura level
  const getColor = () => {
    if (aura < 0) return 'bg-red-600'
    if (aura < 30) return 'bg-red-500'
    if (aura < 60) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  return (
    <div className="space-y-2">
      {showLabel && (
        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-600">Aura</span>
          <span className={`font-bold ${aura < 0 ? 'text-red-600' : 'text-gray-900'}`}>
            {aura} / {maxAura}
          </span>
        </div>
      )}
      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${getColor()}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
