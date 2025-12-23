interface PrimaryButtonProps {
    children: React.ReactNode
    onClick?: () => void
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
}

export default function PrimaryButton({
    children,
    onClick,
    type = 'button',
    disabled = false
}: PrimaryButtonProps) {
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`
        w-full h-[52px]
        bg-[#FFF200] text-black font-bold
        rounded-xl shadow-sm
        transition-all duration-200
        ${disabled
                    ? 'opacity-50 cursor-not-allowed'
                    : 'hover:shadow-md active:scale-[0.98]'
                }
      `}
        >
            {children}
        </button>
    )
}