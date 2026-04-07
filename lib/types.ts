export interface GmailToken {
  value: string;
  validatedAt: number;
}

export interface ParsedEmail {
  messageId: string;
  subject: string;
  from: {
    raw: string;
    name: string;
    email: string;
    domain: string;
  };
  unsubscribeLink: string | null;
  unsubscribeMailto: string | null;
  unsubscribePost: string | null;
  receivedAt: string;
  isRead: boolean;
}

export interface SenderGroup {
  id: string;
  name: string;
  email: string;
  domain: string;
  unreadCount: number;
  totalCount: number;
  messageIds: string[];
  unreadMessageIds: string[];
  subjects: string[];
  unsubscribeLink: string | null;
  unsubscribeMailto: string | null;
  unsubscribePost: string | null;
  category: 'newsletter' | 'promotional' | 'spam' | 'legitimate' | 'unknown';
  status: 'pending' | 'read' | 'deleted' | 'unsubscribed' | 'kept';
}

export type BulkAction = 'mark_read' | 'delete' | 'keep';
export type SortField = 'unreadCount' | 'totalCount' | 'name' | 'category';
export type SortDirection = 'asc' | 'desc';
export type CategoryFilter = 'all' | 'newsletter' | 'promotional' | 'spam';

export interface AppState {
  token: string | null;
  senders: SenderGroup[];
  scanStatus: 'idle' | 'scanning' | 'done' | 'error';
  scanProgress: { current: number; total: number; stage: string };
  selectedSenderIds: Set<string>;
}
