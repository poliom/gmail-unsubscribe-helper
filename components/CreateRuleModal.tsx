'use client';

import { useEffect, useRef, useState } from 'react';
import { SenderGroup } from '@/lib/types';
import {
  GmailLabel,
  listLabels,
  getOrCreateLabel,
  createSenderFilter,
  applyLabelToMessages,
} from '@/lib/gmail';

interface Props {
  token: string;
  senders: SenderGroup[];
  onClose: () => void;
  onDone: (labelName: string, affectedCount: number) => void;
}

type Step = 'idle' | 'running' | 'done' | 'error';

export default function CreateRuleModal({ token, senders, onClose, onDone }: Props) {
  const [labelName, setLabelName] = useState('');
  const [skipInbox, setSkipInbox] = useState(true);
  const [applyExisting, setApplyExisting] = useState(true);
  const [existingLabels, setExistingLabels] = useState<GmailLabel[]>([]);
  const [step, setStep] = useState<Step>('idle');
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    listLabels(token)
      .then((labels) => setExistingLabels(labels.filter((l) => l.type === 'user')))
      .catch(() => {});
  }, [token]);

  const totalEmails = senders.reduce((t, s) => t + s.messageIds.length, 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = labelName.trim();
    if (!name) return;

    setStep('running');
    setError('');
    try {
      setProgress('Getting or creating label…');
      const label = await getOrCreateLabel(token, name);

      setProgress('Creating filters…');
      for (const sender of senders) {
        await createSenderFilter(token, sender.email, label.id, skipInbox);
      }

      if (applyExisting) {
        setProgress(`Applying label to ${totalEmails} existing emails…`);
        const allIds = senders.flatMap((s) => s.messageIds);
        await applyLabelToMessages(token, allIds, label.id, skipInbox);
      }

      setStep('done');
      onDone(name, applyExisting ? totalEmails : 0);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setError(msg);
      setStep('error');
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-gray-800">
          <h2 className="text-base font-semibold text-white">Create label rule</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-300 text-xl leading-none">×</button>
        </div>

        <div className="px-6 py-4">
          <p className="text-xs text-gray-400 mb-4">
            Creating a rule for{' '}
            <span className="text-white font-medium">{senders.length} sender{senders.length !== 1 ? 's' : ''}</span>
            {' '}({totalEmails} email{totalEmails !== 1 ? 's' : ''} total).
          </p>

          <div className="flex flex-wrap gap-1 mb-4 max-h-24 overflow-y-auto">
            {senders.map((s) => (
              <span key={s.id} className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded-full truncate max-w-[200px]" title={s.email}>
                {s.name || s.email}
              </span>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="px-6 pb-4 space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Label / folder name</label>
              <input
                ref={inputRef}
                list="label-suggestions"
                type="text"
                value={labelName}
                onChange={(e) => setLabelName(e.target.value)}
                placeholder="e.g. Newsletters"
                disabled={step === 'running'}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              />
              <datalist id="label-suggestions">
                {existingLabels.map((l) => (
                  <option key={l.id} value={l.name} />
                ))}
              </datalist>
              {existingLabels.some((l) => l.name.toLowerCase() === labelName.trim().toLowerCase()) && (
                <p className="text-xs text-yellow-500 mt-1">This label already exists and will be reused.</p>
              )}
            </div>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={skipInbox}
                onChange={(e) => setSkipInbox(e.target.checked)}
                disabled={step === 'running'}
                className="accent-blue-500 mt-0.5"
              />
              <span className="text-sm text-gray-300">
                Move to folder (skip inbox)
                <span className="block text-xs text-gray-500">New and existing emails will bypass the inbox.</span>
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={applyExisting}
                onChange={(e) => setApplyExisting(e.target.checked)}
                disabled={step === 'running'}
                className="accent-blue-500 mt-0.5"
              />
              <span className="text-sm text-gray-300">
                Apply to existing emails
                <span className="block text-xs text-gray-500">Label and move all {totalEmails} emails from these senders now.</span>
              </span>
            </label>
          </div>

          {step === 'running' && (
            <div className="px-6 pb-4">
              <div className="flex items-center gap-2 text-sm text-blue-400">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                {progress}
              </div>
            </div>
          )}

          {step === 'error' && (
            <div className="px-6 pb-4">
              <p className="text-xs text-red-400">{error}</p>
            </div>
          )}

          <div className="px-6 pb-5 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={step === 'running'}
              className="text-sm text-gray-400 hover:text-white transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!labelName.trim() || step === 'running'}
              className="text-sm bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-1.5 rounded-lg transition-colors"
            >
              {step === 'running' ? 'Applying…' : 'Create rule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
