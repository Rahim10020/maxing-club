'use client'

import { useState } from 'react'
import Image from 'next/image'

interface TextInputProps {
    placeholder: string
    value: string
    onChange: (value: string) => void
    type?: 'text' | 'password'
    showTogglePassword?: boolean
}

export default function TextInput({
    placeholder,
    value,
    onChange,
    type = 'text',
    showTogglePassword = false
}: TextInputProps) {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false)

    const inputType = type === 'password' && !isPasswordVisible ? 'password' : 'text'

    return (
        <div className="relative w-full">
            <input
                type={inputType}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="
          w-full h-[52px]
          px-4 pr-12
          bg-[#F8F9FA] text-gray-900
          rounded-xl
          border border-transparent
          focus:outline-none focus:ring-2 focus:ring-[#FFF200] focus:border-transparent
          placeholder:text-gray-400
          transition-all duration-200
        "
            />

            {/* Toggle password visibility */}
            {showTogglePassword && type === 'password' && (
                <button
                    type="button"
                    onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label={isPasswordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                    <Image
                        src="/icons/eye.svg"
                        alt="Toggle password"
                        width={24}
                        height={24}
                        className={isPasswordVisible ? 'opacity-100' : 'opacity-50'}
                    />
                </button>
            )}
        </div>
    )
}