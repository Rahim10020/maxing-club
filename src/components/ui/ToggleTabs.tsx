interface ToggleTabsProps {
    options: string[]
    activeIndex: number
    onChange: (index: number) => void
}

export default function ToggleTabs({
    options,
    activeIndex,
    onChange
}: ToggleTabsProps) {
    return (
        <div className="inline-flex bg-gray-100 rounded-full p-1 gap-1">
            {options.map((option, index) => {
                const isActive = index === activeIndex

                return (
                    <button
                        key={index}
                        onClick={() => onChange(index)}
                        className={`
              px-6 py-2 rounded-full font-semibold text-sm
              transition-all duration-200
              ${isActive
                                ? 'bg-[#FFF200] text-black shadow-sm'
                                : 'bg-transparent text-gray-500 hover:text-gray-700'
                            }
            `}
                    >
                        {option}
                    </button>
                )
            })}
        </div>
    )
}