'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { TextInput, PrimaryButton } from '@/components/ui'

export default function RegisterPage() {
    const router = useRouter()
    const [pseudo, setPseudo] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        setError('')

        // Validation basique
        if (pseudo.length < 3) {
            setError('Le pseudo doit contenir au moins 3 caractères')
            return
        }

        if (password.length < 6) {
            setError('Le mot de passe doit contenir au moins 6 caractères')
            return
        }

        if (password !== confirmPassword) {
            setError('Les mots de passe ne correspondent pas')
            return
        }

        setIsLoading(true)

        // Logique temporaire - sera remplacé par Supabase Auth + création profil avec aura=100
        console.log('Inscription:', { pseudo, password })

        // Simulation d'un délai réseau
        setTimeout(() => {
            setIsLoading(false)
            // Redirection vers la page d'accueil après inscription réussie
            router.push('/')
        }, 1000)
    }

    const isFormValid = pseudo && password && confirmPassword

    return (
        <div className="min-h-screen bg-[#F5F5DC] flex flex-col">
            {/* Header */}
            <div className="pt-12 pb-8 px-6">
                <h1 className="text-4xl font-bold text-black text-center">
                    Inscription
                </h1>
            </div>

            {/* Form */}
            <div className="flex-1 px-6 py-8">
                <form onSubmit={handleSubmit} className="space-y-6 max-w-md mx-auto">
                    {/* Message d'erreur */}
                    {error && (
                        <div className="bg-[#FEE2E2] border border-[#EF4444] text-[#EF4444] px-4 py-3 rounded-xl text-sm">
                            {error}
                        </div>
                    )}

                    {/* Pseudo Input */}
                    <div>
                        <TextInput
                            placeholder="Pseudo..."
                            value={pseudo}
                            onChange={setPseudo}
                            type="text"
                        />
                    </div>

                    {/* Password Input */}
                    <div>
                        <TextInput
                            placeholder="Mot de passe"
                            value={password}
                            onChange={setPassword}
                            type="password"
                            showTogglePassword
                        />
                    </div>

                    {/* Confirm Password Input */}
                    <div>
                        <TextInput
                            placeholder="Confirmer Mot de passe"
                            value={confirmPassword}
                            onChange={setConfirmPassword}
                            type="password"
                            showTogglePassword
                        />
                    </div>

                    {/* Indication de force du mot de passe */}
                    {password && (
                        <div className="text-xs text-gray-600 px-1">
                            {password.length < 6 ? (
                                <span className="text-[#EF4444]">
                                    ⚠️ Le mot de passe doit contenir au moins 6 caractères
                                </span>
                            ) : (
                                <span className="text-[#22C55E]">
                                    ✓ Mot de passe valide
                                </span>
                            )}
                        </div>
                    )}

                    {/* Espace vertical généreux */}
                    <div className="pt-8">
                        <PrimaryButton
                            type="submit"
                            disabled={isLoading || !isFormValid}
                        >
                            {isLoading ? 'Inscription...' : "S'inscrire"}
                        </PrimaryButton>
                    </div>

                    {/* Lien vers connexion */}
                    <div className="text-center pt-4">
                        <p className="text-sm text-gray-600">
                            Déjà un compte ?{' '}
                            <Link
                                href="/login"
                                className="text-black font-semibold underline"
                            >
                                Se connecter
                            </Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    )
}