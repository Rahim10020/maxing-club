'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
    TextInput,
    ImpactToggle,
    SliderInput
} from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { createProposal } from '@/lib/supabase/queries'
import { addPendingProposal } from '@/lib/idb/queue'
import { isOnline } from '@/lib/idb/db'

export default function NewRulePage() {
    const router = useRouter()
    const { user } = useAuth()

    // État du formulaire
    const [ruleName, setRuleName] = useState('')
    const [impact, setImpact] = useState<'positive' | 'negative'>('negative')
    const [points, setPoints] = useState(-6)
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Synchroniser l'impact avec le signe des points
    useEffect(() => {
        if (points > 0 && impact === 'negative') {
            setImpact('positive')
        } else if (points < 0 && impact === 'positive') {
            setImpact('negative')
        }
    }, [points, impact])

    const handleClose = () => {
        router.back()
    }

    const handleImpactChange = (newImpact: 'positive' | 'negative') => {
        setImpact(newImpact)
        // Ajuster automatiquement les points selon l'impact choisi
        if (newImpact === 'positive' && points < 0) {
            setPoints(Math.abs(points))
        } else if (newImpact === 'negative' && points > 0) {
            setPoints(-points)
        }
    }

    const handlePointsChange = (newPoints: number) => {
        setPoints(newPoints)
    }

    const handleSubmit = async () => {
        if (!user) {
            alert('Vous devez être connecté pour créer une règle')
            return
        }

        // Validation basique
        if (!ruleName.trim()) {
            alert('Veuillez entrer un nom pour la règle')
            return
        }

        if (ruleName.trim().length < 5) {
            alert('Le nom de la règle doit contenir au moins 5 caractères')
            return
        }

        if (points === 0) {
            alert('Les points ne peuvent pas être à zéro')
            return
        }

        setIsSubmitting(true)

        try {
            const proposalData = {
                type: 'new_rule' as const,
                proposer_id: user.id,
                new_rule_name: ruleName.trim(),
                new_rule_value: points,
                justification: `Proposition de nouvelle règle : ${ruleName.trim()}`
            }

            // Vérifier si on est en ligne
            if (isOnline()) {
                // Mode en ligne - envoi direct à Supabase
                await createProposal(proposalData)
                alert('✅ Règle soumise au vote !')
            } else {
                // Mode hors ligne - sauvegarde dans IndexedDB
                await addPendingProposal(proposalData)
                alert('📦 Règle enregistrée localement. Elle sera synchronisée à la reconnexion.')
            }

            router.push('/notifications')
        } catch (error) {
            console.error('Erreur lors de la création de la règle:', error)
            alert('❌ Erreur lors de la création de la règle')
        } finally {
            setIsSubmitting(false)
        }
    }

    const canSubmit = ruleName.trim() && points !== 0

    return (
        <div className="min-h-screen bg-[#F5F5DC] pb-24">
            {/* Header avec bouton fermer */}
            <header className="sticky top-0 z-40 bg-[#F5F5DC] border-b border-gray-200">
                <div className="max-w-screen-md mx-auto px-4 h-16 flex items-center">
                    {/* Bouton fermer */}
                    <button
                        onClick={handleClose}
                        className="w-10 h-10 flex items-center justify-center -ml-2"
                        aria-label="Fermer"
                    >
                        <Image
                            src="/icons/close.svg"
                            alt="Fermer"
                            width={24}
                            height={24}
                            className="opacity-80"
                        />
                    </button>

                    {/* Titre centré */}
                    <h1 className="flex-1 text-xl font-bold text-black text-center pr-10">
                        Nouvelle règle
                    </h1>
                </div>
            </header>

            {/* Contenu principal */}
            <main className="max-w-screen-md mx-auto px-4 py-6 space-y-6">
                {/* Message d'information */}
                <div className="bg-white/50 rounded-xl p-4 text-center border border-gray-200">
                    <p className="text-sm text-gray-600">
                        📋 Proposez une nouvelle règle qui sera soumise au vote
                    </p>
                </div>

                {/* Input nom de la règle */}
                <div className="space-y-3">
                    <label className="block text-sm font-semibold text-gray-700">
                        Nom de la règle
                    </label>
                    <TextInput
                        placeholder="Ex: Arriver en retard"
                        value={ruleName}
                        onChange={setRuleName}
                        type="text"
                    />
                    {ruleName.trim() && (
                        <p className="text-xs text-gray-500 px-1">
                            ✓ {ruleName.length} caractères
                        </p>
                    )}
                </div>

                {/* Section Impact sur l&apos;Aura */}
                <div className="space-y-3">
                    <label className="block text-sm font-semibold text-gray-700">
                        Impact sur l&apos;Aura
                    </label>
                    <div className="flex justify-center">
                        <ImpactToggle
                            value={impact}
                            onChange={handleImpactChange}
                        />
                    </div>
                    <p className="text-xs text-gray-500 text-center px-1">
                        {impact === 'positive'
                            ? '✨ Cette règle augmentera l\'aura'
                            : '⚠️ Cette règle diminuera l\'aura'
                        }
                    </p>
                </div>

                {/* Section Ajustements */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-gray-700">
                            Ajustements
                        </h3>
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                            POINTS
                        </span>
                    </div>

                    {/* Slider Input avec variant dynamique */}
                    <div className="py-4">
                        <SliderInput
                            value={points}
                            onChange={handlePointsChange}
                            min={-100}
                            max={100}
                            variant={impact === 'negative' ? 'negative' : 'positive'}
                        />
                    </div>

                    {/* Indication de l'impact */}
                    <div className="bg-white rounded-xl p-4 border border-gray-200">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Impact total :</span>
                            <span className={`text-lg font-bold ${points > 0 ? 'text-[#22C55E]' : 'text-[#EF4444]'
                                }`}>
                                {points > 0 ? '+' : ''}{points} points
                            </span>
                        </div>
                    </div>
                </div>

                {/* Aperçu de la règle */}
                <div className="bg-white/50 rounded-xl p-4 border border-gray-200 space-y-3">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        Aperçu
                    </h4>
                    <div className="bg-[#F9FAFB] rounded-xl p-4 border border-gray-100">
                        <div className="flex items-center gap-4">
                            <div className="flex-1 min-w-0">
                                <p className="text-sm text-gray-900">
                                    {ruleName.trim() || 'Nom de la règle...'}
                                </p>
                            </div>
                            <div className="flex-shrink-0">
                                <span className={`
                  inline-flex items-center justify-center
                  rounded-full font-bold px-3 py-1 text-sm
                  ${points > 0
                                        ? 'bg-[#E6F7ED] text-[#22C55E]'
                                        : points < 0
                                            ? 'bg-[#FEE2E2] text-[#EF4444]'
                                            : 'bg-[#F3F4F6] text-[#6B7280]'
                                    }
                `}>
                                    {points > 0 ? '+' : ''}{points}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Exemples de règles */}
                <div className="bg-white rounded-xl p-4 border border-gray-200 space-y-2">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">
                        💡 Exemples de règles
                    </h4>
                    <div className="space-y-2 text-sm text-gray-600">
                        <p>
                            <span className="font-semibold text-[#22C55E]">Positif :</span> Aider un membre, Cuisiner pour le groupe
                        </p>
                        <p>
                            <span className="font-semibold text-[#EF4444]">Négatif :</span> Arriver en retard, Oublier un anniversaire
                        </p>
                    </div>
                </div>

                {/* Bouton de soumission */}
                <div className="pt-4">
                    <button
                        onClick={handleSubmit}
                        disabled={!canSubmit || isSubmitting}
                        className={`
              w-full h-[52px]
              bg-[#FFF200] text-black font-bold
              rounded-xl shadow-sm
              transition-all duration-200
              flex items-center justify-center gap-2
              ${!canSubmit || isSubmitting
                                ? 'opacity-50 cursor-not-allowed'
                                : 'hover:shadow-md active:scale-[0.98]'
                            }
            `}
                    >
                        <Image
                            src="/icons/vote.svg"
                            alt="Soumettre"
                            width={20}
                            height={20}
                        />
                        <span>
                            {isSubmitting ? 'Envoi en cours...' : 'Soumettre au vote'}
                        </span>
                    </button>
                </div>

                {/* Note d'information */}
                <div className="text-center text-xs text-gray-500 pb-4">
                    <p>
                        ℹ️ Cette règle sera soumise au vote de tous les membres
                    </p>
                </div>
            </main>
        </div>
    )
}