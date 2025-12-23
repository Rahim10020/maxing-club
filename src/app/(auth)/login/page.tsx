'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { TextInput, PrimaryButton } from '@/components/ui'
import { supabase } from '@/lib/supabase/client'

// Schéma de validation avec Zod
const loginSchema = z.object({
    email: z.string().min(3, 'Le pseudo doit contenir au moins 3 caractères'),
    password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères')
})

type LoginFormData = z.infer<typeof loginSchema>

export default function LoginPage() {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')

    const {
        register,
        handleSubmit,
        formState: { errors },
        watch
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        mode: 'onBlur'
    })

    const email = watch('email')
    const password = watch('password')

    const onSubmit = async (data: LoginFormData) => {
        setIsLoading(true)
        setError('')

        try {
            // Connexion avec Supabase
            // On utilise un format d'email fictif basé sur le pseudo
            const emailAddress = `${data.email.toLowerCase()}@maxingclub.local`

            const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
                email: emailAddress,
                password: data.password
            })

            if (authError) {
                // Messages d'erreur personnalisés
                if (authError.message.includes('Invalid login credentials')) {
                    setError('Pseudo ou mot de passe incorrect')
                } else if (authError.message.includes('Email not confirmed')) {
                    setError('Veuillez confirmer votre email')
                } else {
                    setError(authError.message)
                }
                return
            }

            if (authData.user) {
                // Succès - redirection vers la page d'accueil
                router.push('/')
                router.refresh()
            }
        } catch (err) {
            console.error('Erreur de connexion:', err)
            setError('Une erreur est survenue lors de la connexion')
        } finally {
            setIsLoading(false)
        }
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
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-md mx-auto">
                    {/* Message d'erreur global */}
                    {error && (
                        <div className="bg-[#FEE2E2] border border-[#EF4444] text-[#EF4444] px-4 py-3 rounded-xl text-sm">
                            {error}
                        </div>
                    )}

                    {/* Pseudo Input */}
                    <div>
                        <input
                            {...register('email')}
                            type="text"
                            placeholder="Pseudo..."
                            className="
                w-full h-[52px]
                px-4
                bg-[#F8F9FA] text-gray-900
                rounded-xl
                border border-transparent
                focus:outline-none focus:ring-2 focus:ring-[#FFF200] focus:border-transparent
                placeholder:text-gray-400
                transition-all duration-200
              "
                        />
                        {errors.email && (
                            <p className="text-[#EF4444] text-xs mt-1 px-1">{errors.email.message}</p>
                        )}
                    </div>

                    {/* Password Input */}
                    <div>
                        <input
                            {...register('password')}
                            type="password"
                            placeholder="Mot de passe"
                            className="
                w-full h-[52px]
                px-4
                bg-[#F8F9FA] text-gray-900
                rounded-xl
                border border-transparent
                focus:outline-none focus:ring-2 focus:ring-[#FFF200] focus:border-transparent
                placeholder:text-gray-400
                transition-all duration-200
              "
                        />
                        {errors.password && (
                            <p className="text-[#EF4444] text-xs mt-1 px-1">{errors.password.message}</p>
                        )}
                    </div>

                    {/* Espace vertical généreux */}
                    <div className="pt-8">
                        <PrimaryButton
                            type="submit"
                            disabled={isLoading || !email || !password}
                        >
                            {isLoading ? (
                                <span className="flex items-center gap-2">
                                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Connexion...
                                </span>
                            ) : 'Connecter'}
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