'use client'

interface ImpactToggleProps {
    value: 'positive' | 'negative'
    onChange: (value: 'positive' | 'negative') => void
}

export default function ImpactToggle({ value, onChange }: ImpactToggleProps) {
    return (
        <div className="inline-flex bg-gray-100 rounded-full p-1 gap-1">
            {/* Bouton Positif */}
            <button
                onClick={() => onChange('positive')}
                className={`
          px-6 py-2 rounded-full font-semibold text-sm
          transition-all duration-200
          ${value === 'positive'
                        ? 'bg-[#E6F7ED] text-[#22C55E] shadow-sm'
                        : 'bg-transparent text-gray-500 hover:text-gray-700'
                    }
        `}
            >
                Positif
            </button>

            {/* Bouton Négatif */}
            <button
                onClick={() => onChange('negative')}
                className={`
          px-6 py-2 rounded-full font-semibold text-sm
          transition-all duration-200
          ${value === 'negative'
                        ? 'bg-[#FECACA] text-[#EF4444] shadow-sm'
                        : 'bg-transparent text-gray-500 hover:text-gray-700'
                    }
        `}
            >
                Négatif
            </button>
        </div>
    )
}