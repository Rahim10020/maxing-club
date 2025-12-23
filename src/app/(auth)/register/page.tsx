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
const registerSchema = z.object({
    username: z.string()
        .min(3, 'Le pseudo doit contenir au moins 3 caractères')
        .max(20, 'Le pseudo ne peut pas dépasser 20 caractères')
        .regex(/^[a-zA-Z0-9_-]+$/, 'Le pseudo ne peut contenir que des lettres, chiffres, tirets et underscores'),
    password: z.string()
        .min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
    confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
})

type RegisterFormData = z.infer<typeof registerSchema>

export default function RegisterPage() {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')

    const {
        register,
        handleSubmit,
        formState: { errors },
        watch
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
        mode: 'onBlur'
    })

    const username = watch('username')
    const password = watch('password')
    const confirmPassword = watch('confirmPassword')

    const onSubmit = async (data: RegisterFormData) => {
        setIsLoading(true)
        setError('')

        try {
            // Créer l'email fictif basé sur le pseudo
            const email = `${data.username.toLowerCase()}@maxingclub.local`

            // 1. Inscription avec Supabase Auth
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password: data.password,
                options: {
                    data: {
                        username: data.username,
                    },
                    // Désactiver l'email de confirmation pour simplifier
                    emailRedirectTo: undefined,
                }
            })

            if (authError) {
                // Messages d'erreur personnalisés
                if (authError.message.includes('User already registered')) {
                    setError('Ce pseudo est déjà utilisé')
                } else {
                    setError(authError.message)
                }
                return
            }

            if (!authData.user) {
                setError('Erreur lors de la création du compte')
                return
            }

            // 2. Créer le profil dans la table profiles
            const { error: profileError } = await supabase
                .from('profiles')
                .insert({
                    id: authData.user.id,
                    username: data.username,
                    aura_general: 100,
                    aura_mensuelle: 100,
                    description: 'Nouveau membre du Maxing Club',
                    created_at: new Date().toISOString()
                })

            if (profileError) {
                console.error('Erreur de création du profil:', profileError)
                // Ne pas bloquer l'inscription si le profil échoue
                // Le profil peut être créé via un trigger Supabase
            }

            // 3. Succès - Redirection vers la page d'accueil
            router.push('/')
            router.refresh()

        } catch (err) {
            console.error('Erreur d\'inscription:', err)
            setError('Une erreur est survenue lors de l\'inscription')
        } finally {
            setIsLoading(false)
        }
    }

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
                            {...register('username')}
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
                        {errors.username && (
                            <p className="text-[#EF4444] text-xs mt-1 px-1">{errors.username.message}</p>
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

                    {/* Confirm Password Input */}
                    <div>
                        <input
                            {...register('confirmPassword')}
                            type="password"
                            placeholder="Confirmer Mot de passe"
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
                        {errors.confirmPassword && (
                            <p className="text-[#EF4444] text-xs mt-1 px-1">{errors.confirmPassword.message}</p>
                        )}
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
                            disabled={isLoading || !username || !password || !confirmPassword}
                        >
                            {isLoading ? (
                                <span className="flex items-center gap-2">
                                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Inscription...
                                </span>
                            ) : "S'inscrire"}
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