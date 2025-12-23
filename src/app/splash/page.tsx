'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

export default function SplashPage() {
    const router = useRouter()

    useEffect(() => {
        // Redirection automatique après 3 secondes
        const timer = setTimeout(() => {
            router.push('/login')
        }, 3000)

        return () => clearTimeout(timer)
    }, [router])

    // Permettre le tap pour passer immédiatement
    const handleTap = () => {
        router.push('/login')
    }

    return (
        <div
            className="fixed inset-0 bg-[#F5F5DC] flex flex-col items-center justify-between overflow-hidden"
            onClick={handleTap}
        >
            {/* Image Thomas Shelby - Prend la majorité de l'écran */}
            <div className="flex-1 w-full flex items-center justify-center p-4 pt-8">
                <div className="relative w-full max-w-md aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl">
                    <Image
                        src="/images/thomas-shelby.jpg"
                        alt="Maxing Club"
                        fill
                        className="object-cover"
                        priority
                    />
                </div>
            </div>

            {/* Bande jaune avec logo */}
            <div className="w-full bg-[#FEFFC4] py-8 px-4 flex flex-col items-center justify-center gap-4">
                {/* Titre */}
                <h1 className="text-4xl md:text-5xl font-black text-black tracking-tight text-center">
                    MAXING-CLUB
                </h1>

                {/* Icône chevrons vers le haut */}
                <div className="flex flex-col items-center gap-0">
                    <svg
                        className="w-8 h-8 text-black"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z" />
                        <path d="M7.41 9.41L12 4.83l4.59 4.58L18 8l-6-6-6 6z" />
                    </svg>
                </div>

                {/* Texte d'indication subtil */}
                <p className="text-xs text-gray-600 text-center opacity-70">
                    Tapez pour continuer
                </p>
            </div>
        </div>
    )
}
