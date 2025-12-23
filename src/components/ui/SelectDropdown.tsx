import Image from 'next/image'

interface SelectOption {
    value: string
    label: string
}

interface SelectDropdownProps {
    options: SelectOption[]
    value: string
    onChange: (value: string) => void
    placeholder: string
}

export default function SelectDropdown({
    options,
    value,
    onChange,
    placeholder
}: SelectDropdownProps) {
    return (
        <div className="relative w-full">
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="
          w-full h-[52px]
          px-4 pr-12
          bg-[#F8F9FA] text-gray-900
          rounded-xl
          border border-transparent
          focus:outline-none focus:ring-2 focus:ring-[#FFF200] focus:border-transparent
          appearance-none
          cursor-pointer
          font-medium
          transition-all duration-200
        "
            >
                {/* Option placeholder */}
                <option value="" disabled>
                    {placeholder}
                </option>

                {/* Options */}
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>

            {/* Icône flèche */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                <Image
                    src="/icons/arrow-down.svg"
                    alt="Select"
                    width={20}
                    height={20}
                    className="opacity-50"
                />
            </div>
        </div>
    )
}