import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { subject, sender, domain } = await req.json();
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ category: 'unknown' });
  }

  const prompt = `You are an email classifier. Given the sender info and subject of an email, classify it.
Sender: ${sender}
Domain: ${domain}
Subject: ${subject}

Reply with ONLY one word: newsletter, promotional, spam, or legitimate.`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 10, temperature: 0 },
        }),
      }
    );

    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim().toLowerCase() ?? '';
    const valid = ['newsletter', 'promotional', 'spam', 'legitimate'];
    const category = valid.includes(raw) ? raw : 'unknown';
    return NextResponse.json({ category });
  } catch {
    return NextResponse.json({ category: 'unknown' });
  }
}
