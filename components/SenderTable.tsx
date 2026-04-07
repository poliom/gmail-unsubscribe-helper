'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/AppContext';
import { markAsRead, moveToTrash } from '@/lib/gmail';
import { SenderGroup, SortField, SortDirection, CategoryFilter } from '@/lib/types';
import StatsBar from './StatsBar';
import FilterBar from './FilterBar';
import SenderRow from './SenderRow';
import BulkActionBar from './BulkActionBar';
import CreateRuleModal from './CreateRuleModal';

export default function SenderTable() {
  const { token, senders, setSenders, setScanStatus, selectedSenderIds, setSelectedSenderIds } = useApp();
  const router = useRouter();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [hasUnsub, setHasUnsub] = useState<boolean | null>(null);
  const [sortField, setSortField] = useState<SortField>('unreadCount');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [toast, setToast] = useState('');
  const [showRuleModal, setShowRuleModal] = useState(false);

  const visible = useMemo(() => {
    let list = senders.filter((s) => s.status !== 'deleted' && s.status !== 'kept');
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((s) => s.name.toLowerCase().includes(q) || s.domain.toLowerCase().includes(q) || s.email.toLowerCase().includes(q));
    }
    if (category !== 'all') list = list.filter((s) => s.category === category);
    if (hasUnsub === true) list = list.filter((s) => s.unsubscribeLink || s.unsubscribeMailto);
    if (hasUnsub === false) list = list.filter((s) => !s.unsubscribeLink && !s.unsubscribeMailto);

    list.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'unreadCount') cmp = a.unreadCount - b.unreadCount;
      else if (sortField === 'totalCount') cmp = a.totalCount - b.totalCount;
      else if (sortField === 'name') cmp = a.name.localeCompare(b.name);
      else if (sortField === 'category') cmp = a.category.localeCompare(b.category);
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return list;
  }, [senders, search, category, hasUnsub, sortField, sortDir]);

  function handleSort(field: SortField) {
    if (sortField === field) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortField(field); setSortDir('desc'); }
  }

  function toggleSelect(id: string) {
    const next = new Set(selectedSenderIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedSenderIds(next);
  }

  function selectAll() { setSelectedSenderIds(new Set(visible.map((s) => s.id))); }
  function deselectAll() { setSelectedSenderIds(new Set()); }

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  function updateSender(id: string, patch: Partial<SenderGroup>) {
    setSenders(senders.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  async function handleMarkRead(sender: SenderGroup) {
    updateSender(sender.id, { status: 'read', unreadCount: 0, unreadMessageIds: [] });
    try {
      await markAsRead(token!, sender.unreadMessageIds);
      showToast(`Marked ${sender.unreadMessageIds.length} emails as read`);
    } catch { showToast('Failed to mark as read'); }
  }

  async function handleDelete(sender: SenderGroup) {
    updateSender(sender.id, { status: 'deleted' });
    try {
      await moveToTrash(token!, sender.messageIds);
      showToast(`Moved ${sender.messageIds.length} emails to trash`);
    } catch { showToast('Failed to delete emails'); }
  }

  function handleKeep(sender: SenderGroup) {
    updateSender(sender.id, { status: 'kept' });
  }

  const selected = visible.filter((s) => selectedSenderIds.has(s.id));
  const affectedEmails = selected.reduce((t, s) => t + s.unreadMessageIds.length, 0);

  async function handleBulkMarkRead() {
    const ids = selected.flatMap((s) => s.unreadMessageIds);
    selected.forEach((s) => updateSender(s.id, { status: 'read', unreadCount: 0, unreadMessageIds: [] }));
    setSelectedSenderIds(new Set());
    try { await markAsRead(token!, ids); showToast(`Marked ${ids.length} emails as read`); }
    catch { showToast('Some emails could not be marked as read'); }
  }

  async function handleBulkDelete() {
    const ids = selected.flatMap((s) => s.messageIds);
    selected.forEach((s) => updateSender(s.id, { status: 'deleted' }));
    setSelectedSenderIds(new Set());
    try { await moveToTrash(token!, ids); showToast(`Moved ${ids.length} emails to trash`); }
    catch { showToast('Some emails could not be deleted'); }
  }

  function handleBulkKeep() {
    selected.forEach((s) => updateSender(s.id, { status: 'kept' }));
    setSelectedSenderIds(new Set());
  }

  function handleRuleDone(labelName: string, affectedCount: number) {
    setShowRuleModal(false);
    setSelectedSenderIds(new Set());
    showToast(
      affectedCount > 0
        ? `Rule created: "${labelName}" — ${affectedCount} emails labelled`
        : `Rule created for label "${labelName}"`
    );
  }

  function handleRescan() {
    setScanStatus('idle');
    router.push('/scan');
  }

  if (!token) {
    router.replace('/');
    return null;
  }

  if (senders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-4xl mb-4">🎉</p>
        <h2 className="text-2xl font-semibold mb-2">Your inbox is clean!</h2>
        <p className="text-gray-400 mb-6">No newsletter or spam senders found.</p>
        <button onClick={handleRescan} className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg">
          Re-scan
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Inbox Cleanup</h1>
        <button onClick={handleRescan} className="text-sm text-gray-400 hover:text-white underline">
          Re-scan
        </button>
      </div>

      <StatsBar senders={senders.filter((s) => s.status !== 'deleted' && s.status !== 'kept')} />
      <FilterBar
        search={search} onSearch={setSearch}
        category={category} onCategory={setCategory}
        hasUnsub={hasUnsub} onHasUnsub={setHasUnsub}
        sortField={sortField} sortDir={sortDir} onSort={handleSort}
      />

      <div className="flex items-center gap-3 mb-2 text-sm text-gray-500">
        <button onClick={selectAll} className="hover:text-gray-300">Select all</button>
        <span>·</span>
        <button onClick={deselectAll} className="hover:text-gray-300">Deselect all</button>
        <span className="ml-auto">{visible.length} senders</span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-800">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-900 text-gray-400 text-xs uppercase">
              <th className="px-3 py-3 w-8" />
              <th className="px-3 py-3 text-left">Sender</th>
              <th className="px-3 py-3 text-left">Domain</th>
              <th className="px-3 py-3 text-left">Unread</th>
              <th className="px-3 py-3 text-left">Total</th>
              <th className="px-3 py-3 text-left">Category</th>
              <th className="px-3 py-3 text-left">Unsub</th>
              <th className="px-3 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((s) => (
              <SenderRow
                key={s.id}
                sender={s}
                selected={selectedSenderIds.has(s.id)}
                onSelect={toggleSelect}
                onMarkRead={handleMarkRead}
                onDelete={handleDelete}
                onKeep={handleKeep}
              />
            ))}
          </tbody>
        </table>
      </div>

      <BulkActionBar
        selectedCount={selected.length}
        affectedEmails={affectedEmails}
        onMarkRead={handleBulkMarkRead}
        onDelete={handleBulkDelete}
        onKeep={handleBulkKeep}
        onCreateRule={() => setShowRuleModal(true)}
      />

      {showRuleModal && (
        <CreateRuleModal
          token={token!}
          senders={selected}
          onClose={() => setShowRuleModal(false)}
          onDone={handleRuleDone}
        />
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 bg-gray-800 text-white text-sm px-4 py-3 rounded-lg shadow-xl border border-gray-700">
          {toast}
        </div>
      )}
    </div>
  );
}
