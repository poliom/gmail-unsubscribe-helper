'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/AppContext';
import { fetchAllUnreadIds, fetchMetadataBatch } from '@/lib/gmail';
import { parseFromHeader, parseUnsubscribeHeader } from '@/lib/parsers';
import { classifySenders } from '@/lib/classifiers';
import { SenderGroup } from '@/lib/types';

export default function ScanProgress() {
  const { token, setSenders, setScanStatus, scanProgress, setScanProgress, setToken } = useApp();
  const router = useRouter();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    if (!token) {
      router.replace('/');
      return;
    }

    runScan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runScan() {
    setScanStatus('scanning');
    try {
      setScanProgress({ current: 0, total: 0, stage: 'Fetching unread email IDs…' });
      const ids = await fetchAllUnreadIds(token!, (found) =>
        setScanProgress({ current: found, total: 0, stage: `Found ${found} unread emails…` })
      );

      if (ids.length === 0) {
        setSenders([]);
        setScanStatus('done');
        router.push('/results');
        return;
      }

      setScanProgress({ current: 0, total: ids.length, stage: 'Loading email metadata…' });
      const messages = await fetchMetadataBatch(token!, ids, (done) =>
        setScanProgress({ current: done, total: ids.length, stage: `Loading emails… ${done} / ${ids.length}` })
      );

      setScanProgress({ current: ids.length, total: ids.length, stage: 'Grouping by sender…' });

      const map = new Map<string, SenderGroup>();
      for (const msg of messages) {
        const fromRaw = msg.headers['From'] ?? '';
        const { name, email, domain } = parseFromHeader(fromRaw);
        const key = email.toLowerCase();
        const isUnread = msg.labelIds.includes('UNREAD');
        const unsubHeader = msg.headers['List-Unsubscribe'] ?? '';
        const { httpLink, mailtoLink } = unsubHeader ? parseUnsubscribeHeader(unsubHeader) : { httpLink: null, mailtoLink: null };
        const unsubPost = msg.headers['List-Unsubscribe-Post'] ?? null;

        if (!map.has(key)) {
          map.set(key, {
            id: key,
            name,
            email,
            domain,
            unreadCount: 0,
            totalCount: 0,
            messageIds: [],
            unreadMessageIds: [],
            subjects: [],
            unsubscribeLink: httpLink,
            unsubscribeMailto: mailtoLink,
            unsubscribePost: unsubPost,
            category: 'unknown',
            status: 'pending',
          });
        }

        const group = map.get(key)!;
        group.totalCount++;
        group.messageIds.push(msg.id);
        const subject = msg.headers['Subject'] ?? '(no subject)';
        group.subjects.push(subject);
        if (isUnread) {
          group.unreadCount++;
          group.unreadMessageIds.push(msg.id);
        }
        if (!group.unsubscribeLink && httpLink) group.unsubscribeLink = httpLink;
        if (!group.unsubscribeMailto && mailtoLink) group.unsubscribeMailto = mailtoLink;
        if (!group.unsubscribePost && unsubPost) group.unsubscribePost = unsubPost;
      }

      const groups = Array.from(map.values());

      // Classify senders without unsubscribe headers
      const toClassify = groups
        .filter((g) => !g.unsubscribeLink && !g.unsubscribeMailto)
        .map((g) => ({ id: g.id, name: g.name, domain: g.domain, subject: '' }));

      if (toClassify.length > 0) {
        setScanProgress({ current: ids.length, total: ids.length, stage: `Classifying ${toClassify.length} senders…` });
        const cats = await classifySenders(toClassify);
        for (const g of groups) {
          if (cats[g.id]) g.category = cats[g.id];
          else if (g.unsubscribeLink || g.unsubscribeMailto) g.category = 'newsletter';
        }
      } else {
        for (const g of groups) {
          if (g.unsubscribeLink || g.unsubscribeMailto) g.category = 'newsletter';
        }
      }

      // Keep only actionable senders
      const filtered = groups.filter((g) =>
        ['newsletter', 'promotional', 'spam', 'unknown'].includes(g.category) ||
        g.unsubscribeLink || g.unsubscribeMailto
      );

      setSenders(filtered);
      setScanStatus('done');
      router.push('/results');
    } catch (e: unknown) {
      const err = e as { status?: number };
      if (err?.status === 401) {
        setToken(null);
        router.replace('/');
      } else {
        setScanStatus('error');
      }
    }
  }

  function handleCancel() {
    setScanStatus('idle');
    router.replace('/');
  }

  const pct = scanProgress.total > 0
    ? Math.round((scanProgress.current / scanProgress.total) * 100)
    : 0;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4">
      <div className="w-full max-w-md text-center">
        <h2 className="text-2xl font-semibold mb-2">Scanning your inbox…</h2>
        <p className="text-gray-400 text-sm mb-8">{scanProgress.stage || 'Starting…'}</p>

        <div className="w-full bg-gray-800 rounded-full h-3 mb-4 overflow-hidden">
          <div
            className="bg-blue-500 h-3 rounded-full transition-all duration-300"
            style={{ width: `${scanProgress.total > 0 ? pct : 10}%` }}
          />
        </div>

        {scanProgress.total > 0 && (
          <p className="text-gray-500 text-xs mb-6">
            {scanProgress.current} / {scanProgress.total}
          </p>
        )}

        <button
          onClick={handleCancel}
          className="text-sm text-gray-500 hover:text-gray-300 underline transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
