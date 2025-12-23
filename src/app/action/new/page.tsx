'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
    ToggleTabs,
    SelectDropdown,
    SliderInput,
    TextInput
} from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { getProfiles, createProposal } from '@/lib/supabase/queries'
import { addPendingProposal } from '@/lib/idb/queue'
import { isOnline } from '@/lib/idb/db'
import type { Profile } from '@/types/supabase'

export default function NewProposalPage() {
    const router = useRouter()
    const { user } = useAuth()

    // État du formulaire
    const [activeTab, setActiveTab] = useState(0) // 0 = Modifier Aura, 1 = + Règle
    const [targetMember, setTargetMember] = useState('')
    const [auraValue, setAuraValue] = useState(55)
    const [justification, setJustification] = useState('')
    const [ruleTitle, setRuleTitle] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Liste des membres (vraies données)
    const [members, setMembers] = useState<Profile[]>([])
    const [loadingMembers, setLoadingMembers] = useState(true)

    // Charger la liste des membres
    useEffect(() => {
        const fetchMembers = async () => {
            try {
                const profiles = await getProfiles()
                // Filtrer l'utilisateur actuel de la liste
                const otherMembers = profiles.filter(p => p.id !== user?.id)
                setMembers(otherMembers)
            } catch (error) {
                console.error('Erreur lors du chargement des membres:', error)
            } finally {
                setLoadingMembers(false)
            }
        }

        fetchMembers()
    }, [user?.id])

    const isAuraType = activeTab === 0

    const handleClose = () => {
        router.back()
    }

    const handleSubmit = async () => {
        if (!user) {
            alert('Vous devez être connecté pour créer une proposition')
            return
        }

        // Validation basique
        if (isAuraType) {
            if (!targetMember) {
                alert('Veuillez sélectionner un membre')
                return
            }
            if (auraValue === 0) {
                alert('La valeur d\'aura ne peut pas être zéro')
                return
            }
        } else {
            if (!ruleTitle.trim()) {
                alert('Veuillez entrer un titre pour la règle')
                return
            }
            if (auraValue === 0) {
                alert('La valeur de la règle ne peut pas être zéro')
                return
            }
        }

        if (!justification.trim() || justification.length < 10) {
            alert('La justification doit contenir au moins 10 caractères')
            return
        }

        setIsSubmitting(true)

        try {
            const proposalData = {
                type: isAuraType ? ('aura_change' as const) : ('new_rule' as const),
                proposer_id: user.id,
                justification: justification.trim(),
                ...(isAuraType ? {
                    target_user_id: targetMember,
                    aura_change: auraValue
                } : {
                    new_rule_name: ruleTitle.trim(),
                    new_rule_value: auraValue
                })
            }

            // Vérifier si on est en ligne
            if (isOnline()) {
                // Mode en ligne - envoi direct à Supabase
                await createProposal(proposalData)
                alert('✅ Proposition soumise au vote !')
            } else {
                // Mode hors ligne - sauvegarde dans IndexedDB
                await addPendingProposal(proposalData)
                alert('📦 Proposition enregistrée localement. Elle sera synchronisée à la reconnexion.')
            }

            router.push('/notifications')
        } catch (error) {
            console.error('Erreur lors de la création de la proposition:', error)
            alert('❌ Erreur lors de la création de la proposition')
        } finally {
            setIsSubmitting(false)
        }
    }

    const canSubmit = targetMember && justification.trim() &&
        (isAuraType ? auraValue !== 0 : ruleTitle.trim())

    // Convertir les profils en options pour le dropdown
    const memberOptions = members.map(m => ({
        value: m.id,
        label: m.username
    }))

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
                        Nouvelle action
                    </h1>
                </div>
            </header>

            {/* Contenu principal */}
            <main className="max-w-screen-md mx-auto px-4 py-6 space-y-6">
                {/* Toggle Tabs */}
                <div className="flex justify-center">
                    <ToggleTabs
                        options={['Modifier Aura', '+ Règle']}
                        activeIndex={activeTab}
                        onChange={setActiveTab}
                    />
                </div>

                {/* Section Destinataire */}
                <div className="space-y-3">
                    <label className="block text-sm font-semibold text-gray-700">
                        À qui est-ce destiné ?
                    </label>
                    {loadingMembers ? (
                        <div className="h-[52px] bg-gray-200 rounded-xl animate-pulse" />
                    ) : (
                        <SelectDropdown
                            options={memberOptions}
                            value={targetMember}
                            onChange={setTargetMember}
                            placeholder="Sélectionner un membre"
                        />
                    )}
                </div>

                {/* Section Ajustements (pour Aura) ou Titre (pour Règle) */}
                {isAuraType ? (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-gray-700">
                                Ajustements
                            </h3>
                            <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                                POINTS
                            </span>
                        </div>

                        {/* Slider Input */}
                        <div className="py-4">
                            <SliderInput
                                value={auraValue}
                                onChange={setAuraValue}
                                min={-100}
                                max={100}
                            />
                        </div>
                    </div>
                ) : (
                    <div className="space-y-3">
                        <label className="block text-sm font-semibold text-gray-700">
                            Titre de la règle
                        </label>
                        <TextInput
                            placeholder="Ex: Ne pas arriver en retard..."
                            value={ruleTitle}
                            onChange={setRuleTitle}
                            type="text"
                        />
                    </div>
                )}

                {/* Section Justification */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <label className="block text-sm font-semibold text-gray-700">
                            Pourquoi ?
                        </label>

                        {/* Icône micro (désactivé pour l'instant) */}
                        <button
                            disabled
                            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            aria-label="Enregistrement vocal (bientôt disponible)"
                            title="Enregistrement vocal (bientôt disponible)"
                        >
                            <Image
                                src="/icons/audio.svg"
                                alt="Audio"
                                width={24}
                                height={24}
                                className="opacity-60"
                            />
                        </button>
                    </div>

                    {/* Textarea pour justification */}
                    <textarea
                        value={justification}
                        onChange={(e) => setJustification(e.target.value)}
                        placeholder="Donne les raisons de cette modification..."
                        rows={4}
                        className="
              w-full px-4 py-3
              bg-[#F8F9FA] text-gray-900
              rounded-xl
              border border-transparent
              focus:outline-none focus:ring-2 focus:ring-[#FFF200] focus:border-transparent
              placeholder:text-gray-400
              resize-none
              transition-all duration-200
            "
                    />

                    {/* Compteur de caractères */}
                    <div className="flex justify-end">
                        <span className="text-xs text-gray-400">
                            {justification.length} caractères
                        </span>
                    </div>
                </div>

                {/* Aperçu de l'action */}
                <div className="bg-white/50 rounded-xl p-4 border border-gray-200">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                        Aperçu
                    </h4>
                    <div className="space-y-1 text-sm">
                        <p>
                            <span className="font-semibold">Type:</span>{' '}
                            <span className="text-gray-700">
                                {isAuraType ? 'Modification d\'aura' : 'Nouvelle règle'}
                            </span>
                        </p>
                        <p>
                            <span className="font-semibold">Cible:</span>{' '}
                            <span className="text-gray-700">
                                {targetMember
                                    ? memberOptions.find(o => o.value === targetMember)?.label ?? '—'
                                    : '—'}
                            </span>
                        </p>
                        {isAuraType && (
                            <p>
                                <span className="font-semibold">Aura:</span>{' '}
                                <span className={`font-bold ${auraValue > 0 ? 'text-[#22C55E]' : 'text-[#EF4444]'
                                    }`}>
                                    {auraValue > 0 ? '+' : ''}{auraValue}
                                </span>
                            </p>
                        )}
                        {!isAuraType && ruleTitle && (
                            <p>
                                <span className="font-semibold">Règle:</span>{' '}
                                <span className="text-gray-700">{ruleTitle}</span>
                            </p>
                        )}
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
                        ℹ️ Cette proposition sera soumise au vote de tous les membres
                    </p>
                </div>
            </main>
        </div>
    )
}