import React, { useEffect, useState } from 'react';
import { useSaveGame } from '@/lib/stores/useSaveGame';

interface SaveLoadMenuProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'save' | 'load';
}

export default function SaveLoadMenu({ isOpen, onClose, mode }: SaveLoadMenuProps) {
  const { saves, isLoading, error, saveGame, loadGame, getAllSaves, deleteGame } = useSaveGame();
  const [selectedSlot, setSelectedSlot] = useState<number>(1);

  useEffect(() => {
    if (isOpen) {
      getAllSaves();
    }
  }, [isOpen, getAllSaves]);

  const handleSave = async () => {
    const success = await saveGame(selectedSlot);
    if (success) {
      onClose();
    }
  };

  const handleLoad = async () => {
    const success = await loadGame(selectedSlot);
    if (success) {
      onClose();
    }
  };

  const handleDelete = async (slot: number) => {
    if (confirm(`Are you sure you want to delete save slot ${slot}?`)) {
      await deleteGame(slot);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-gray-900 border-2 border-red-600 rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-red-400">
            {mode === 'save' ? 'Save Game' : 'Load Game'}
          </h2>
          <button
            onClick={onClose}
            className="text-red-400 hover:text-red-300 text-2xl"
          >
            ×
          </button>
        </div>

        {error && (
          <div className="bg-red-900 border border-red-600 rounded p-3 mb-4">
            <p className="text-red-200">{error}</p>
          </div>
        )}

        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((slot) => {
            const save = saves.find(s => s.saveSlot === slot);
            const isSelected = selectedSlot === slot;

            return (
              <div
                key={slot}
                className={`border rounded p-3 cursor-pointer transition-colors ${
                  isSelected 
                    ? 'border-red-400 bg-red-900 bg-opacity-30' 
                    : 'border-gray-600 hover:border-gray-500'
                }`}
                onClick={() => setSelectedSlot(slot)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-white">
                      Slot {slot}
                    </div>
                    {save ? (
                      <div className="text-sm text-gray-300">
                        <div>{save.characterName} ({save.characterTrope})</div>
                        <div>{save.currentChapter}</div>
                        <div>Level {save.playerLevel} • Sanity: {save.sanityLevel}%</div>
                        <div className="text-xs text-gray-400">
                          {new Date(save.updatedAt).toLocaleDateString()} • 
                          {Math.floor(save.playtimeMinutes / 60)}h {save.playtimeMinutes % 60}m
                        </div>
                      </div>
                    ) : (
                      <div className="text-sm text-gray-500">Empty Slot</div>
                    )}
                  </div>
                  
                  {save && mode === 'load' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(slot);
                      }}
                      className="text-red-400 hover:text-red-300 px-2 py-1 text-sm"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={mode === 'save' ? handleSave : handleLoad}
            disabled={isLoading || (mode === 'load' && !saves.find(s => s.saveSlot === selectedSlot))}
            className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white py-2 px-4 rounded transition-colors"
          >
            {isLoading ? 'Processing...' : mode === 'save' ? 'Save' : 'Load'}
          </button>
        </div>
      </div>
    </div>
  );
}