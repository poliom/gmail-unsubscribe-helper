const BASE = 'https://gmail.googleapis.com/gmail/v1/users/me';

async function gmailFetch(token: string, path: string, options?: RequestInit) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw Object.assign(new Error(err?.error?.message ?? res.statusText), { status: res.status });
  }
  return res.json();
}

export async function validateToken(token: string): Promise<void> {
  await gmailFetch(token, '/profile');
}

export async function fetchAllUnreadIds(
  token: string,
  onProgress: (found: number) => void
): Promise<string[]> {
  const ids: string[] = [];
  let pageToken: string | undefined;

  do {
    const params = new URLSearchParams({ q: 'is:unread', maxResults: '500' });
    if (pageToken) params.set('pageToken', pageToken);
    const data = await gmailFetch(token, `/messages?${params}`);
    if (data.messages) {
      ids.push(...data.messages.map((m: { id: string }) => m.id));
      onProgress(ids.length);
    }
    pageToken = data.nextPageToken;
  } while (pageToken);

  return ids;
}

export async function fetchMessageMetadata(
  token: string,
  id: string
): Promise<{ id: string; headers: Record<string, string>; labelIds: string[] }> {
  const params = new URLSearchParams({ format: 'metadata' });
  params.append('metadataHeaders', 'From');
  params.append('metadataHeaders', 'Subject');
  params.append('metadataHeaders', 'List-Unsubscribe');
  params.append('metadataHeaders', 'List-Unsubscribe-Post');
  const data = await gmailFetch(token, `/messages/${id}?${params}`);
  const headers: Record<string, string> = {};
  for (const h of data.payload?.headers ?? []) {
    headers[h.name] = h.value;
  }
  return { id: data.id, headers, labelIds: data.labelIds ?? [] };
}

export async function fetchMetadataBatch(
  token: string,
  ids: string[],
  onProgress: (done: number) => void,
  concurrency = 10
): Promise<Array<{ id: string; headers: Record<string, string>; labelIds: string[] }>> {
  const results: Array<{ id: string; headers: Record<string, string>; labelIds: string[] }> = [];
  let done = 0;

  for (let i = 0; i < ids.length; i += concurrency) {
    const chunk = ids.slice(i, i + concurrency);
    const chunkResults = await Promise.all(chunk.map((id) => fetchMessageMetadata(token, id)));
    results.push(...chunkResults);
    done += chunk.length;
    onProgress(done);
  }

  return results;
}

export async function markAsRead(token: string, ids: string[]): Promise<void> {
  for (let i = 0; i < ids.length; i += 1000) {
    const chunk = ids.slice(i, i + 1000);
    await gmailFetch(token, '/messages/batchModify', {
      method: 'POST',
      body: JSON.stringify({ ids: chunk, removeLabelIds: ['UNREAD'] }),
    });
  }
}

export async function moveToTrash(token: string, ids: string[]): Promise<void> {
  for (let i = 0; i < ids.length; i += 1000) {
    const chunk = ids.slice(i, i + 1000);
    await gmailFetch(token, '/messages/batchModify', {
      method: 'POST',
      body: JSON.stringify({ ids: chunk, addLabelIds: ['TRASH'], removeLabelIds: ['INBOX'] }),
    });
  }
}

export async function fetchAllIdsFromSender(token: string, email: string): Promise<string[]> {
  const ids: string[] = [];
  let pageToken: string | undefined;

  do {
    const params = new URLSearchParams({ q: `from:${email}`, maxResults: '500' });
    if (pageToken) params.set('pageToken', pageToken);
    const data = await gmailFetch(token, `/messages?${params}`);
    if (data.messages) ids.push(...data.messages.map((m: { id: string }) => m.id));
    pageToken = data.nextPageToken;
  } while (pageToken);

  return ids;
}
