import AuraBadge from './AuraBadge'

interface RuleCardProps {
    text: string
    auraValue: number
}

export default function RuleCard({ text, auraValue }: RuleCardProps) {
    return (
        <div className="flex items-center gap-4 p-4 bg-[#F9FAFB] rounded-xl border border-gray-100">
            {/* Texte de la règle */}
            <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 leading-relaxed">
                    {text}
                </p>
            </div>

            {/* Badge Aura */}
            <div className="flex-shrink-0">
                <AuraBadge value={auraValue} size="medium" />
            </div>
        </div>
    )
}