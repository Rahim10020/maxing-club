'use client'

import { Button } from './Button'

interface VoteButtonsProps {
  onApprove: () => void
  onReject: () => void
  disabled?: boolean
  hasVoted?: boolean
}

export function VoteButtons({ onApprove, onReject, disabled = false, hasVoted = false }: VoteButtonsProps) {
  if (hasVoted) {
    return (
      <div className="flex gap-3">
        <div className="flex-1 px-6 py-3 rounded-lg bg-gray-100 text-gray-600 text-center font-medium">
          Vote enregistré
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-3">
      <Button
        onClick={onApprove}
        variant="primary"
        disabled={disabled}
        fullWidth
      >
        ✓ Approuver
      </Button>
      <Button
        onClick={onReject}
        variant="danger"
        disabled={disabled}
        fullWidth
      >
        ✗ Rejeter
      </Button>
    </div>
  )
}
