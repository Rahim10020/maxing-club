'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { TextInput, PrimaryButton } from '@/components/ui'

export default function LoginPage() {
    const router = useRouter()
    const [pseudo, setPseudo] = useState('')
    const [password, setPassword] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        setIsLoading(true)

        // Logique temporaire - sera remplacé par Supabase Auth
        console.log('Connexion:', { pseudo, password })

        // Simulation d'un délai réseau
        setTimeout(() => {
            setIsLoading(false)
            // Redirection vers la page d'accueil (temporaire)
            router.push('/')
        }, 1000)
    }

    return (
        <div className="min-h-screen bg-[#F5F5DC] flex flex-col">
            {/* Header */}
            <div className="pt-12 pb-8 px-6">
                <h1 className="text-4xl font-bold text-black text-center">
                    Connexion
                </h1>
            </div>

            {/* Form */}
            <div className="flex-1 px-6 py-8">
                <form onSubmit={handleSubmit} className="space-y-6 max-w-md mx-auto">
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

                    {/* Espace vertical généreux */}
                    <div className="pt-8">
                        <PrimaryButton
                            type="submit"
                            disabled={isLoading || !pseudo || !password}
                        >
                            {isLoading ? 'Connexion...' : 'Connecter'}
                        </PrimaryButton>
                    </div>

                    {/* Lien vers inscription */}
                    <div className="text-center pt-4">
                        <p className="text-sm text-gray-600">
                            Pas encore de compte ?{' '}
                            <Link
                                href="/register"
                                className="text-black font-semibold underline"
                            >
                                S'inscrire
                            </Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    )
}