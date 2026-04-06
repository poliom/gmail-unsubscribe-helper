'use client';

import { CategoryFilter, SortField, SortDirection } from '@/lib/types';

interface Props {
  search: string;
  onSearch: (v: string) => void;
  category: CategoryFilter;
  onCategory: (v: CategoryFilter) => void;
  hasUnsub: boolean | null;
  onHasUnsub: (v: boolean | null) => void;
  sortField: SortField;
  sortDir: SortDirection;
  onSort: (field: SortField) => void;
}

const CATEGORIES: { value: CategoryFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'newsletter', label: 'Newsletter' },
  { value: 'promotional', label: 'Promotional' },
  { value: 'spam', label: 'Spam' },
];

const SORTS: { value: SortField; label: string }[] = [
  { value: 'unreadCount', label: 'Unread' },
  { value: 'totalCount', label: 'Total' },
  { value: 'name', label: 'Name' },
  { value: 'category', label: 'Category' },
];

export default function FilterBar({ search, onSearch, category, onCategory, hasUnsub, onHasUnsub, sortField, sortDir, onSort }: Props) {
  return (
    <div className="flex flex-wrap gap-3 mb-4 items-center">
      <input
        type="text"
        placeholder="Search sender or domain…"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 w-56"
      />

      <div className="flex gap-1">
        {CATEGORIES.map((c) => (
          <button
            key={c.value}
            onClick={() => onCategory(c.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              category === c.value
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <select
        value={hasUnsub === null ? '' : String(hasUnsub)}
        onChange={(e) => onHasUnsub(e.target.value === '' ? null : e.target.value === 'true')}
        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none"
      >
        <option value="">All (unsub filter)</option>
        <option value="true">Has unsubscribe link</option>
        <option value="false">No unsubscribe link</option>
      </select>

      <div className="flex gap-1 ml-auto">
        <span className="text-xs text-gray-500 self-center mr-1">Sort:</span>
        {SORTS.map((s) => (
          <button
            key={s.value}
            onClick={() => onSort(s.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              sortField === s.value
                ? 'bg-gray-700 text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            {s.label} {sortField === s.value ? (sortDir === 'asc' ? '↑' : '↓') : ''}
          </button>
        ))}
      </div>
    </div>
  );
}
