'use client';

interface Props {
  selectedCount: number;
  affectedEmails: number;
  onMarkRead: () => void;
  onDelete: () => void;
  onKeep: () => void;
  onCreateRule: () => void;
}

export default function BulkActionBar({ selectedCount, affectedEmails, onMarkRead, onDelete, onKeep, onCreateRule }: Props) {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-gray-800 border border-gray-700 rounded-xl shadow-2xl px-6 py-3 flex items-center gap-4">
      <span className="text-sm text-gray-300">
        <span className="font-semibold text-white">{selectedCount}</span> senders ·{' '}
        <span className="font-semibold text-white">{affectedEmails}</span> emails affected
      </span>
      <div className="w-px h-5 bg-gray-600" />
      <button
        onClick={onCreateRule}
        className="text-sm bg-purple-700 hover:bg-purple-600 text-white px-3 py-1.5 rounded-lg transition-colors"
      >
        Create rule
      </button>
      <button
        onClick={onMarkRead}
        className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg transition-colors"
      >
        Mark all as Read
      </button>
      <button
        onClick={onDelete}
        className="text-sm bg-red-700 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg transition-colors"
      >
        Delete all
      </button>
      <button
        onClick={onKeep}
        className="text-sm text-gray-400 hover:text-white transition-colors"
      >
        Keep
      </button>
    </div>
  );
}
