export async function classifySenders(
  senders: Array<{ id: string; name: string; domain: string; subject: string }>
): Promise<Record<string, 'newsletter' | 'promotional' | 'spam' | 'legitimate'>> {
  const results: Record<string, 'newsletter' | 'promotional' | 'spam' | 'legitimate'> = {};
  const concurrency = 5;

  for (let i = 0; i < senders.length; i += concurrency) {
    const chunk = senders.slice(i, i + concurrency);
    await Promise.all(
      chunk.map(async (s) => {
        try {
          const res = await fetch('/api/classify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ subject: s.subject, sender: s.name, domain: s.domain }),
          });
          const data = await res.json();
          results[s.id] = data.category ?? 'unknown';
        } catch {
          results[s.id] = 'legitimate';
        }
      })
    );
  }

  return results;
}
