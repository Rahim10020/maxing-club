'use client'

import { ChangeEvent } from 'react'
import Image from 'next/image'

interface SliderInputProps {
    value: number
    onChange: (value: number) => void
    min?: number
    max?: number
    variant?: 'positive' | 'negative'
}

export default function SliderInput({
    value,
    onChange,
    min = -100,
    max = 100,
    variant = 'positive'
}: SliderInputProps) {
    const handleDecrement = () => {
        const newValue = Math.max(min, value - 5)
        onChange(newValue)
    }

    const handleIncrement = () => {
        const newValue = Math.min(max, value + 5)
        onChange(newValue)
    }

    const handleSliderChange = (e: ChangeEvent<HTMLInputElement>) => {
        onChange(Number(e.target.value))
    }

    // Déterminer la couleur du texte selon la valeur et la variante
    const getValueColor = () => {
        if (variant === 'negative') {
            return 'text-[#EF4444]'
        }
        if (value > 0) return 'text-[#22C55E]'
        if (value < 0) return 'text-[#EF4444]'
        return 'text-gray-600'
    }

    // Déterminer la couleur du bouton + selon la variante
    const getPlusButtonColor = () => {
        if (variant === 'negative') {
            return value >= max
                ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                : 'bg-[#FECACA] hover:bg-[#FCA5A5] text-[#EF4444] active:scale-95'
        }
        return value >= max
            ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
            : 'bg-[#FFF200] hover:bg-[#E6DB00] text-black active:scale-95'
    }

    // Déterminer la couleur du thumb selon la variante
    const getThumbColor = () => {
        return variant === 'negative' ? '#EF4444' : '#FFF200'
    }

    return (
        <div className="w-full space-y-4">
            {/* Boutons et valeur */}
            <div className="flex items-center justify-center gap-6">
                {/* Bouton - */}
                <button
                    onClick={handleDecrement}
                    disabled={value <= min}
                    className={`
            w-12 h-12 rounded-full
            flex items-center justify-center
            transition-all duration-200
            ${value <= min
                            ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                            : 'bg-gray-200 hover:bg-gray-300 text-gray-700 active:scale-95'
                        }
          `}
                    aria-label="Diminuer"
                >
                    <Image
                        src="/icons/minus.svg"
                        alt="Moins"
                        width={24}
                        height={24}
                        className={value <= min ? 'opacity-30' : 'opacity-60'}
                    />
                </button>

                {/* Valeur centrale */}
                <div className="min-w-[80px] text-center">
                    <span className={`text-4xl font-bold ${getValueColor()}`}>
                        {value > 0 ? '+' : ''}{value}
                    </span>
                </div>

                {/* Bouton + */}
                <button
                    onClick={handleIncrement}
                    disabled={value >= max}
                    className={`
            w-12 h-12 rounded-full
            flex items-center justify-center
            transition-all duration-200
            ${getPlusButtonColor()}
          `}
                    aria-label="Augmenter"
                >
                    <Image
                        src="/icons/plus.svg"
                        alt="Plus"
                        width={24}
                        height={24}
                        className={value >= max ? 'opacity-30' : ''}
                    />
                </button>
            </div>

            {/* Slider */}
            <div className="relative px-2">
                <input
                    type="range"
                    min={min}
                    max={max}
                    value={value}
                    onChange={handleSliderChange}
                    className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer slider-input"
                />

                {/* Styles pour le slider */}
                <style jsx>{`
          .slider-input::-webkit-slider-thumb {
            appearance: none;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            background: ${getThumbColor()};
            cursor: pointer;
            border: 3px solid white;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            transition: transform 0.2s;
          }
          
          .slider-input::-webkit-slider-thumb:hover {
            transform: scale(1.1);
          }
          
          .slider-input::-webkit-slider-thumb:active {
            transform: scale(0.95);
          }

          .slider-input::-moz-range-thumb {
            width: 24px;
            height: 24px;
            border-radius: 50%;
            background: ${getThumbColor()};
            cursor: pointer;
            border: 3px solid white;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            transition: transform 0.2s;
          }
          
          .slider-input::-moz-range-thumb:hover {
            transform: scale(1.1);
          }
          
          .slider-input::-moz-range-thumb:active {
            transform: scale(0.95);
          }
        `}</style>
            </div>

            {/* Indicateurs min/max */}
            <div className="flex justify-between text-xs text-gray-400 px-2">
                <span>{min}</span>
                <span>{max}</span>
            </div>
        </div>
    )
}