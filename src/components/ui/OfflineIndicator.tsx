import { useOfflineSync } from '@/hooks/useOfflineSync'

export default function OfflineIndicator() {
    const { isOnline, isSyncing, pendingCount, sync } = useOfflineSync()

    // Ne rien afficher si en ligne et rien en attente
    if (isOnline && pendingCount === 0 && !isSyncing) {
        return null
    }

    return (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom duration-300">
            {/* Mode hors ligne */}
            {!isOnline && (
                <div className="bg-gray-900 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    <span className="text-sm font-medium">Mode hors ligne</span>
                    {pendingCount > 0 && (
                        <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
                            {pendingCount} en attente
                        </span>
                    )}
                </div>
            )}

            {/* Synchronisation en cours */}
            {isOnline && isSyncing && (
                <div className="bg-[#FFF200] text-black px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm font-medium">Synchronisation...</span>
                </div>
            )}

            {/* En attente de synchronisation */}
            {isOnline && !isSyncing && pendingCount > 0 && (
                <button
                    onClick={sync}
                    className="bg-[#FFF200] hover:bg-[#E6DB00] text-black px-4 py-2 rounded-full shadow-lg flex items-center gap-2 transition-colors"
                >
                    <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                    <span className="text-sm font-medium">
                        {pendingCount} en attente de sync
                    </span>
                    <span className="text-xs">↻</span>
                </button>
            )}
        </div>
    )
}