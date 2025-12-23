import Image from 'next/image'
import AuraBadge from './AuraBadge'

interface UserCardProps {
    rank?: number
    avatarUrl: string
    username: string
    description: string
    aura: number
}

export default function UserCard({
    rank,
    avatarUrl,
    username,
    description,
    aura
}: UserCardProps) {
    return (
        <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
            {/* Avatar avec badge de rang optionnel */}
            <div className="relative flex-shrink-0">
                <div className="w-[60px] h-[60px] rounded-full overflow-hidden bg-gray-200">
                    <Image
                        src={avatarUrl}
                        alt={username}
                        width={60}
                        height={60}
                        className="w-full h-full object-cover"
                    />
                </div>

                {/* Badge de rang */}
                {rank && (
                    <div className="absolute -top-1 -left-1 w-6 h-6 bg-[#FFF200] rounded-full flex items-center justify-center shadow-sm">
                        <span className="text-black text-xs font-bold">{rank}</span>
                    </div>
                )}
            </div>

            {/* Informations utilisateur */}
            <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 truncate">{username}</h3>
                <p className="text-sm text-gray-500 truncate">{description}</p>
            </div>

            {/* Badge Aura */}
            <div className="flex-shrink-0">
                <AuraBadge value={aura} />
            </div>
        </div>
    )
}