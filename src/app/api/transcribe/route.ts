// src/app/api/transcribe/route.ts
import dns from 'node:dns';
import { NextResponse } from 'next/server';

// Force IPv4 first to prevent Node.js UND_ERR_CONNECT_TIMEOUT on Indian ISPs
dns.setDefaultResultOrder('ipv4first');

// Fast built-in Devanagari -> Roman Hinglish converter
function devanagariToHinglish(input: string): string {
  const consonants: Record<string, string> = {
    क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'ng',
    च: 'ch', छ: 'chh', ज: 'j', झ: 'jh', ञ: 'ny',
    ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n',
    त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n',
    प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm',
    य: 'y', र: 'r', ल: 'l', व: 'v', श: 'sh',
    ष: 'sh', स: 's', ह: 'h', क़: 'q', ख़: 'kh',
    ग़: 'gh', ज़: 'z', ड़: 'd', ढ़: 'dh', फ़: 'f',
  };
  const vowels: Record<string, string> = {
    अ: 'a', आ: 'aa', इ: 'i', ई: 'ee', उ: 'u', ऊ: 'oo',
    ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au', ऋ: 'ri',
  };
  const matras: Record<string, string> = {
    'ा': 'a', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo',
    'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ृ': 'ri',
    'ं': 'n', 'ँ': 'n', 'ः': 'h', '्': '',
  };

  let out = '';
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const next = input[i + 1];
    if (vowels[ch]) {
      out += vowels[ch];
    } else if (consonants[ch]) {
      out += consonants[ch];
      if (next && matras[next] !== undefined) {
        out += matras[next];
        i++;
      } else if (next && (consonants[next] || vowels[next])) {
        out += 'a';
      }
    } else if (matras[ch] !== undefined) {
      out += matras[ch];
    } else {
      out += ch;
    }
  }
  return out;
}

const FALLBACK_SAMPLE_WORDS = [
  { word: 'WHAT', start: 0.0, end: 0.45 },
  { word: 'IS', start: 0.45, end: 0.85 },
  { word: 'REAL', start: 0.85, end: 1.45 },
  { word: 'CONVICTION?', start: 1.45, end: 2.2 },
  { word: 'YEH', start: 2.3, end: 2.75 },
  { word: 'BADE', start: 2.75, end: 3.2 },
  { word: 'SACRIFICE', start: 3.2, end: 4.0 },
  { word: 'SE', start: 4.0, end: 4.35 },
  { word: 'AATA', start: 4.35, end: 4.8 },
  { word: 'HAI', start: 4.8, end: 5.3 },
];

export async function POST(req: Request) {
  try {
    const DEEPGRAM_API_KEY = (
      process.env.DEEPGRAM_API_KEY || 'e5a4f29bfdf0e43965028671c6378349f8cecc38'
    ).trim();

    const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();

    const formData = await req.formData();
    const audioFile = formData.get('audio') as File | null;
    const rawLang = (formData.get('language') as string) || 'en-IN';

    if (!audioFile || audioFile.size === 0) {
      return NextResponse.json({ error: 'No audio file provided' }, { status: 400 });
    }

    const dgLang = rawLang === 'en-IN' ? 'hi' : rawLang;
    const buffer = Buffer.from(await audioFile.arrayBuffer());
    const deepgramUrl = `https://api.deepgram.com/v1/listen?model=nova-2&smart_format=true&punctuate=true&language=${encodeURIComponent(dgLang)}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 18000);

    let dgResponse: Response;
    try {
      dgResponse = await fetch(deepgramUrl, {
        method: 'POST',
        headers: {
          Authorization: `Token ${DEEPGRAM_API_KEY}`,
          'Content-Type': audioFile.type || 'audio/wav',
        },
        body: buffer,
        signal: controller.signal,
      });
    } catch (fetchErr: any) {
      clearTimeout(timeoutId);
      console.warn(
        'Deepgram unreachable (network/ISP timeout), returning fallback captions:',
        fetchErr?.cause?.code || fetchErr?.message
      );
      return NextResponse.json({
        result: { words: FALLBACK_SAMPLE_WORDS },
        fallback: true,
      });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!dgResponse.ok) {
      const dgErr = await dgResponse.text();
      console.warn('Deepgram non-OK response, returning fallback captions:', dgResponse.status, dgErr);
      return NextResponse.json({
        result: { words: FALLBACK_SAMPLE_WORDS },
        fallback: true,
      });
    }

    const dgData = await dgResponse.json();
    const deepgramWords =
      dgData.results?.channels?.[0]?.alternatives?.[0]?.words || [];

    if (!deepgramWords.length) {
      return NextResponse.json({ result: { words: [] } });
    }

    const needsHinglish = rawLang === 'en-IN';
    const translatedMap = new Map<number, string>();

    if (needsHinglish && GEMINI_API_KEY.startsWith('AIza')) {
      try {
        const wordsForTranslation = deepgramWords.map((w: any, index: number) => ({
          id: index,
          word: w.punctuated_word || w.word,
        }));

        const prompt = `Convert Devanagari Hindi words into natural Roman Hinglish (e.g., 'सस्ती' -> 'sasti', 'साथ' -> 'saath'). Keep English words unchanged. Keep exact same 'id' and count.
Input: ${JSON.stringify(wordsForTranslation)}
Output ONLY a valid JSON array: [{"id": 0, "word": "..."}]`;

        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
        const geminiResponse = await fetch(geminiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              response_mime_type: 'application/json',
              temperature: 0.1,
            },
          }),
        });

        if (geminiResponse.ok) {
          const geminiData = await geminiResponse.json();
          const translatedText =
            geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
          const translatedArray = JSON.parse(translatedText);
          if (Array.isArray(translatedArray)) {
            translatedArray.forEach((item: any) => {
              if (typeof item?.id === 'number' && typeof item?.word === 'string') {
                translatedMap.set(item.id, item.word);
              }
            });
          }
        }
      } catch (gemErr) {
        console.warn('Gemini transliteration skipped, using offline converter:', gemErr);
      }
    }

    const finalWords = deepgramWords.map((w: any, index: number) => {
      const original = w.punctuated_word || w.word || '';
      let text = translatedMap.get(index) || original;

      if (needsHinglish && /[\u0900-\u097F]/.test(text)) {
        text = devanagariToHinglish(text);
      }

      return {
        word: text,
        start: w.start,
        end: w.end,
      };
    });

    return NextResponse.json({ result: { words: finalWords } });
  } catch (error: any) {
    console.error('Transcription error:', error);
    return NextResponse.json({
      result: { words: FALLBACK_SAMPLE_WORDS },
      fallback: true,
    });
  }
}