import Image from 'next/image'
import AuraBadge from './AuraBadge'
import VoteProgressBar from './VoteProgressBar'

interface ProposalCardProps {
    avatarUrl: string
    username: string
    timestamp: string
    type: 'aura' | 'rule' | 'other'
    auraChange?: number
    title?: string
    proposer?: string
    justification?: string
    votesFor: number
    votesTotal: number
    status?: 'pending' | 'accepted' | 'rejected'
    showVoteButtons?: boolean
    hasAudio?: boolean
    onVote?: (vote: 'for' | 'against') => void
}

const WAVEFORM_HEIGHTS = [
    28, 46, 70, 55, 34,
    62, 80, 48, 30, 58,
    72, 44, 26, 52, 78,
    60, 36, 50, 74, 42
]

export default function ProposalCard({
    avatarUrl,
    username,
    timestamp,
    type,
    auraChange,
    title,
    proposer,
    justification,
    votesFor,
    votesTotal,
    status = 'pending',
    showVoteButtons = false,
    hasAudio = false,
    onVote
}: ProposalCardProps) {
    return (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            {/* Header: Avatar + Username + Timestamp + AuraBadge */}
            <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                    <Image
                        src={avatarUrl}
                        alt={username}
                        width={40}
                        height={40}
                        className="w-full h-full object-cover"
                    />
                </div>

                <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{username}</h3>
                    <p className="text-xs text-gray-500">{timestamp}</p>
                </div>

                {/* AuraBadge si changement d'aura */}
                {type === 'aura' && auraChange !== undefined && (
                    <AuraBadge value={auraChange} size="medium" />
                )}
            </div>

            {/* Badge "Nouvelle règle" si type rule */}
            {type === 'rule' && title && (
                <div className="mb-3">
                    <div className="inline-flex items-center gap-2 bg-[#FFF200] px-3 py-1.5 rounded-full">
                        <span className="text-sm font-bold text-black">{title}</span>
                    </div>
                    {proposer && (
                        <p className="text-xs text-gray-500 mt-1">{proposer}</p>
                    )}
                </div>
            )}

            {/* Waveform audio si hasAudio */}
            {hasAudio && (
                <div className="mb-3 py-4 px-3 bg-gray-50 rounded-lg flex items-center justify-center gap-1">
                    <Image
                        src="/icons/audio.svg"
                        alt="Audio"
                        width={24}
                        height={24}
                        className="opacity-60"
                    />
                    <div className="flex-1 flex items-center justify-center gap-0.5 h-8">
                        {WAVEFORM_HEIGHTS.map((h, i) => (
                            <div
                                key={i}
                                className="w-1 bg-gray-400 rounded-full"
                                style={{
                                    height: `${h}%`,
                                    minHeight: '20%'
                                }}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Justification */}
            {justification && (
                <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                    {justification}
                </p>
            )}

            {/* Barre de progression des votes */}
            <div className="mb-4">
                <VoteProgressBar for={votesFor} total={votesTotal} status={status} />
            </div>

            {/* Statut accepté/refusé */}
            {status !== 'pending' && (
                <div className="flex items-center gap-2 mb-4">
                    <Image
                        src={status === 'accepted' ? '/icons/checked.svg' : '/icons/close.svg'}
                        alt={status === 'accepted' ? 'Accepté' : 'Refusé'}
                        width={20}
                        height={20}
                        className={status === 'accepted' ? 'text-[#22C55E]' : 'text-[#EF4444]'}
                    />
                    <span
                        className={`text-sm font-semibold ${status === 'accepted' ? 'text-[#22C55E]' : 'text-[#EF4444]'
                            }`}
                    >
                        {status === 'accepted' ? 'Accepté' : 'Refusé'}
                    </span>
                </div>
            )}

            {/* Boutons de vote */}
            {showVoteButtons && status === 'pending' && (
                <div className="flex gap-3 pt-2">
                    <button
                        onClick={() => onVote?.('against')}
                        className="flex-1 h-12 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center gap-2 transition-colors"
                    >
                        <Image
                            src="/icons/close.svg"
                            alt="Contre"
                            width={24}
                            height={24}
                            className="opacity-60"
                        />
                        <span className="font-semibold text-gray-700">Contre</span>
                    </button>

                    <button
                        onClick={() => onVote?.('for')}
                        className="flex-1 h-12 bg-[#FFF200] hover:bg-[#E6DB00] rounded-xl flex items-center justify-center gap-2 transition-colors"
                    >
                        <Image
                            src="/icons/like.svg"
                            alt="Pour"
                            width={24}
                            height={24}
                        />
                        <span className="font-bold text-black">Pour</span>
                    </button>
                </div>
            )}
        </div>
    )
}
