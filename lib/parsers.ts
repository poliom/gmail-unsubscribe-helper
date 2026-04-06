export function parseFromHeader(raw: string): { name: string; email: string; domain: string } {
  const match = raw.match(/^"?([^"<]*)"?\s*<?([^>]+)>?$/);
  if (match) {
    const name = match[1].trim();
    const email = match[2].trim().toLowerCase();
    const domain = email.split('@')[1] ?? '';
    return { name: name || email, email, domain };
  }
  const email = raw.trim().toLowerCase();
  const domain = email.split('@')[1] ?? '';
  return { name: email, email, domain };
}

export function parseUnsubscribeHeader(header: string): {
  httpLink: string | null;
  mailtoLink: string | null;
} {
  const tokens: string[] = [];
  const re = /<([^>]+)>/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(header)) !== null) tokens.push(match[1]);
  let httpLink: string | null = null;
  let mailtoLink: string | null = null;

  for (const token of tokens) {
    if (token.startsWith('mailto:')) {
      mailtoLink = token;
    } else if (token.startsWith('http://') || token.startsWith('https://')) {
      httpLink = token;
    }
  }

  return { httpLink, mailtoLink };
}
