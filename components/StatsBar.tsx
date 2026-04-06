'use client';

import { SenderGroup } from '@/lib/types';

interface Props {
  senders: SenderGroup[];
}

export default function StatsBar({ senders }: Props) {
  const totalSenders = senders.length;
  const totalUnread = senders.reduce((s, g) => s + g.unreadCount, 0);
  const withUnsub = senders.filter((g) => g.unsubscribeLink || g.unsubscribeMailto).length;
  const cleanable = senders.reduce((s, g) => s + g.unreadCount, 0);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
      {[
        { label: 'Senders found', value: totalSenders },
        { label: 'Unread emails', value: totalUnread },
        { label: 'With unsubscribe link', value: withUnsub },
        { label: 'Emails cleanable', value: cleanable },
      ].map((s) => (
        <div key={s.label} className="bg-gray-900 rounded-lg px-4 py-3">
          <div className="text-2xl font-bold text-white">{s.value.toLocaleString()}</div>
          <div className="text-xs text-gray-500 mt-1">{s.label}</div>
        </div>
      ))}
    </div>
  );
}
