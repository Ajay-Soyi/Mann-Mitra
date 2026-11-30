import fs from 'node:fs';
import path from 'node:path';

let cachedEntries = null;

function loadEntries() {
  if (cachedEntries) return cachedEntries;
  try {
    const filePath = path.resolve(process.cwd(), 'server/knowledge/entries.json');
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      cachedEntries = JSON.parse(raw);
      return cachedEntries;
    }
  } catch (err) {
    console.error('[KnowledgeRetrieval] Failed to load knowledge entries:', err);
  }
  return [];
}

/**
 * Searches and retrieves relevant knowledge entries based on user input text and intention.
 * Returns up to maxEntries relevant entries with source attribution.
 */
export function retrieveKnowledge(userInput, intention = null, maxEntries = 2) {
  const entries = loadEntries();
  if (!entries || entries.length === 0) return [];

  const lowerInput = (userInput || '').toLowerCase();
  const tokens = lowerInput.split(/\W+/).filter(t => t.length > 2);

  const scored = entries.map(entry => {
    let score = 0;
    const keywords = entry.keywords || [];

    // Check keyword matches
    for (const kw of keywords) {
      if (lowerInput.includes(kw.toLowerCase())) {
        score += 3;
      }
    }

    // Check token matches against title/content/subtopic
    for (const token of tokens) {
      if (entry.title?.toLowerCase().includes(token)) score += 1;
      if (entry.content?.toLowerCase().includes(token)) score += 1;
      if (entry.subtopic?.toLowerCase().includes(token)) score += 2;
    }

    // Boost score if intention matches category
    if (intention === 'listen' && entry.category === 'empathetic_communication') score += 2;
    if (intention === 'understand' && entry.category === 'empathetic_communication') score += 2;
    if (intention === 'next_step' && (entry.category === 'stress' || entry.category === 'emotional_regulation')) score += 2;

    return { entry, score };
  });

  // Filter those with positive score
  scored.sort((a, b) => b.score - a.score);

  const relevant = scored.filter(s => s.score > 0).map(s => s.entry);

  return relevant.slice(0, maxEntries);
}

/**
 * Formats retrieved knowledge entries into a concise system prompt context block.
 */
export function formatKnowledgeForPrompt(entries) {
  if (!entries || entries.length === 0) return '';

  const summaries = entries.map(e => {
    return `- [Ref: ${e.id} | ${e.title}] ${e.content}\n  Practical Guidance: ${(e.practical_guidance || []).join(' ')}`;
  }).join('\n');

  return `\n\nEvidence-Informed Reference Knowledge (Use to guide your empathetic approach, do not quote as a textbook):\n${summaries}`;
}
