interface VoteProgressBarProps {
    for: number
    total: number
    status?: 'pending' | 'accepted' | 'rejected'
}

export default function VoteProgressBar({
    for: votesFor,
    total,
    status = 'pending'
}: VoteProgressBarProps) {
    // Calculer le pourcentage
    const percentage = total > 0 ? (votesFor / total) * 100 : 0

    // Déterminer la couleur selon le statut
    const getBarColor = () => {
        switch (status) {
            case 'accepted':
                return 'bg-[#22C55E]'
            case 'rejected':
                return 'bg-[#EF4444]'
            case 'pending':
            default:
                return 'bg-[#FFF200]'
        }
    }

    return (
        <div className="w-full space-y-2">
            {/* Barre de progression */}
            <div className="relative w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                    className={`h-full ${getBarColor()} transition-all duration-300 ease-out`}
                    style={{ width: `${percentage}%` }}
                />
            </div>

            {/* Texte des votes */}
            <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 font-medium">
                    {votesFor}/{total} votes
                </span>
                <span className="text-gray-500">
                    {Math.round(percentage)}%
                </span>
            </div>
        </div>
    )
}