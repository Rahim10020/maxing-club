interface AuraBadgeProps {
    value: number
    size?: 'small' | 'medium' | 'large'
}

export default function AuraBadge({ value, size = 'medium' }: AuraBadgeProps) {
    // Déterminer les styles selon la valeur
    const getStyles = () => {
        if (value > 0) {
            return {
                bg: 'bg-[#E6F7ED]',
                text: 'text-[#22C55E]'
            }
        } else if (value < 0) {
            return {
                bg: 'bg-[#FEE2E2]',
                text: 'text-[#EF4444]'
            }
        } else {
            return {
                bg: 'bg-[#F3F4F6]',
                text: 'text-[#6B7280]'
            }
        }
    }

    // Déterminer la taille
    const getSizeClasses = () => {
        switch (size) {
            case 'small':
                return 'px-2 py-0.5 text-xs'
            case 'large':
                return 'px-4 py-2 text-lg'
            case 'medium':
            default:
                return 'px-3 py-1 text-sm'
        }
    }

    const styles = getStyles()
    const sizeClasses = getSizeClasses()

    // Formater la valeur
    const displayValue = value > 0 ? `+${value}` : value

    return (
        <span
            className={`
        inline-flex items-center justify-center
        rounded-full font-bold
        ${styles.bg} ${styles.text} ${sizeClasses}
      `}
        >
            {displayValue}
        </span>
    )
}