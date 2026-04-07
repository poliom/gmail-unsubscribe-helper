'use client';

import { useState } from 'react';
import { SenderGroup } from '@/lib/types';

interface Props {
  sender: SenderGroup;
  selected: boolean;
  onSelect: (id: string) => void;
  onMarkRead: (sender: SenderGroup) => void;
  onDelete: (sender: SenderGroup) => void;
  onKeep: (sender: SenderGroup) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  newsletter: 'bg-blue-900 text-blue-300',
  promotional: 'bg-yellow-900 text-yellow-300',
  spam: 'bg-red-900 text-red-300',
  legitimate: 'bg-green-900 text-green-300',
  unknown: 'bg-gray-800 text-gray-400',
};

export default function SenderRow({ sender, selected, onSelect, onMarkRead, onDelete, onKeep }: Props) {
  const [expanded, setExpanded] = useState(false);
  const unsubUrl = sender.unsubscribeLink ?? sender.unsubscribeMailto;

  return (
    <>
      <tr className={`border-b ${expanded ? 'border-gray-700' : 'border-gray-800'} hover:bg-gray-900 transition-colors group ${selected ? 'bg-gray-900' : ''}`}>
        <td className="px-3 py-3">
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onSelect(sender.id)}
            className="accent-blue-500 w-4 h-4"
          />
        </td>
        <td className="px-3 py-3">
          <div className="font-medium text-white text-sm truncate max-w-[180px]">{sender.name}</div>
          <div className="text-xs text-gray-500 truncate max-w-[180px]">{sender.email}</div>
        </td>
        <td className="px-3 py-3 text-xs text-gray-400">{sender.domain}</td>
        <td className="px-3 py-3 text-sm font-semibold text-white">{sender.unreadCount}</td>
        <td className="px-3 py-3 text-sm text-gray-400">{sender.totalCount}</td>
        <td className="px-3 py-3">
          <span className={`text-xs px-2 py-0.5 rounded-full ${CATEGORY_COLORS[sender.category] ?? CATEGORY_COLORS.unknown}`}>
            {sender.category}
          </span>
        </td>
        <td className="px-3 py-3">
          {unsubUrl ? (
            <a
              href={unsubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {}}
              className="text-blue-400 hover:text-blue-300 text-xs underline"
              title={unsubUrl}
            >
              Unsubscribe
            </a>
          ) : (
            <span className="text-gray-600 text-xs">—</span>
          )}
        </td>
        <td className="px-3 py-3">
          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => setExpanded((v) => !v)}
              className="text-xs text-gray-400 hover:text-gray-200"
              title={expanded ? 'Hide emails' : 'Show emails'}
            >
              {expanded ? '▲' : '▼'}
            </button>
            <button
              onClick={() => onMarkRead(sender)}
              className="text-xs text-blue-400 hover:text-blue-300"
              title="Mark as read"
            >
              Read
            </button>
            <button
              onClick={() => onDelete(sender)}
              className="text-xs text-red-400 hover:text-red-300"
              title="Move to trash"
            >
              Delete
            </button>
            <button
              onClick={() => onKeep(sender)}
              className="text-xs text-gray-400 hover:text-gray-200"
              title="Keep"
            >
              Keep
            </button>
          </div>
        </td>
      </tr>
      {expanded && (
        <tr className="border-b border-gray-800 bg-gray-950">
          <td colSpan={8} className="px-6 py-3">
            <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Emails from this sender</p>
            <ul className="space-y-1 max-h-48 overflow-y-auto">
              {sender.subjects.map((subject, i) => (
                <li key={i} className="text-xs text-gray-300 truncate">
                  {subject}
                </li>
              ))}
            </ul>
          </td>
        </tr>
      )}
    </>
  );
}
