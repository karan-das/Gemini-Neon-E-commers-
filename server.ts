import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { PRODUCTS } from './src/data/products.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const CATALOG_SUMMARY = PRODUCTS.map((p) => ({
  id: p.id,
  name: p.name,
  category: p.category,
  collection: p.collection,
  price: p.price,
  material: p.material,
  fit: p.fit,
  colors: p.colors.map((c) => c.name),
  sizes: p.sizes,
  description: p.description,
}));

const ATELIER_SYSTEM_PROMPT = `You are the KOVA Atelier Styling & Fit Advisor for a minimal, futuristic luxury fashion house (Antwerp / Tokyo / New York).
Respond concisely in 2 to 4 crisp editorial sentences. Be practical, understated, refined, and specific about silhouettes, layering, fabric weights, and sizing.
Only recommend items that actually exist in the KOVA catalog below:
${JSON.stringify(CATALOG_SUMMARY)}`;

// Low-latency structured styling & product recommendations via gemini-3.1-flash-lite
app.post('/api/stylist/recommend', async (req, res) => {
  try {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const currentProductId = typeof req.body?.productId === 'string' ? req.body.productId : undefined;

    if (!query || query.length > 400) {
      res.status(400).json({ error: 'Please provide a concise styling or fit question (1–400 characters).' });
      return;
    }

    const ai = getGeminiClient();
    const focusedProduct = currentProductId
      ? CATALOG_SUMMARY.find((p) => p.id === currentProductId)
      : undefined;

    const userPrompt = focusedProduct
      ? `Client is viewing: ${focusedProduct.name} (${focusedProduct.category}, $${focusedProduct.price}, ${focusedProduct.material}, Fit: ${focusedProduct.fit}).\nClient question: "${query}"\nGive direct styling/fit guidance and suggest 2 to 3 complementary KOVA product IDs (excluding ${focusedProduct.id} unless directly relevant).`
      : `Client request: "${query}"\nGive refined editorial styling advice and select up to 3 matching KOVA product IDs from the catalog.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: userPrompt,
      config: {
        systemInstruction: ATELIER_SYSTEM_PROMPT,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            advice: {
              type: Type.STRING,
              description: 'Concise, refined editorial styling or fit guidance (2-3 sentences max).',
            },
            recommendedIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Exact KOVA product IDs from the catalog that best match or pair with the request.',
            },
            fitNote: {
              type: Type.STRING,
              description: 'Short 1-line sizing or layering tip.',
            },
          },
          required: ['advice', 'recommendedIds', 'fitNote'],
        },
      },
    });

    const rawText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawText);
    const validIds = new Set(PRODUCTS.map((p) => p.id));
    const safeIds = Array.isArray(parsed.recommendedIds)
      ? parsed.recommendedIds.filter((id: unknown): id is string => typeof id === 'string' && validIds.has(id)).slice(0, 3)
      : [];

    res.json({
      advice: typeof parsed.advice === 'string' ? parsed.advice : '',
      fitNote: typeof parsed.fitNote === 'string' ? parsed.fitNote : '',
      recommendedIds: safeIds,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unable to reach Atelier styling service.';
    console.error('Atelier stylist error:', message);
    res.status(500).json({ error: message });
  }
});

// Low-latency streaming endpoint via gemini-3.1-flash-lite (SSE)
app.post('/api/stylist/stream', async (req, res) => {
  try {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const currentProductId = typeof req.body?.productId === 'string' ? req.body.productId : undefined;

    if (!query || query.length > 400) {
      res.status(400).json({ error: 'Please provide a concise question.' });
      return;
    }

    const ai = getGeminiClient();
    const focusedProduct = currentProductId
      ? CATALOG_SUMMARY.find((p) => p.id === currentProductId)
      : undefined;

    const prompt = focusedProduct
      ? `The client is inspecting "${focusedProduct.name}" (${focusedProduct.material}; ${focusedProduct.fit}; $${focusedProduct.price}). Answer their question directly in 2-3 crisp sentences, referencing specific KOVA pieces for pairing where helpful: "${query}"`
      : `Answer the client's luxury styling or shopping query in 2-3 crisp sentences, referencing exact KOVA catalog pieces: "${query}"`;

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const stream = await ai.models.generateContentStream({
      model: 'gemini-3.1-flash-lite',
      contents: prompt,
      config: {
        systemInstruction: ATELIER_SYSTEM_PROMPT,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
      },
    });

    for await (const chunk of stream) {
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
      }
    }
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Streaming stylist request failed.';
    console.error('Atelier stream error:', message);
    if (!res.headersSent) {
      res.status(500).json({ error: message });
    } else {
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
    }
  }
});

async function startServer() {
  const PORT = 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KOVA server listening on http://localhost:${PORT}`);
  });
}

startServer();
