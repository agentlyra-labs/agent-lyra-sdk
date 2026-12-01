export function chunkText(text, { chunkSize = 500, overlap = 50 } = {}) {
  if (typeof text !== "string") {
    throw new Error("text must be a string");
  }
  if (chunkSize <= 0) {
    throw new Error("chunkSize must be > 0");
  }
  if (overlap < 0 || overlap >= chunkSize) {
    throw new Error("overlap must be >= 0 and < chunkSize");
  }

  const chunks = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push(text.slice(start, end));
    if (end === text.length) {
      break;
    }
    start = end - overlap;
  }

  return chunks;
}

export function cosineSimilarity(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
    throw new Error("Vectors must be arrays with equal length.");
  }

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  if (normA === 0 || normB === 0) {
    return 0;
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function createInMemoryVectorStore(embedder) {
  if (typeof embedder !== "function") {
    throw new Error("embedder must be a function");
  }

  const docs = [];

  return {
    async add({ id, text, metadata = {} }) {
      if (!id || typeof text !== "string") {
        throw new Error("Document requires id and text.");
      }
      const vector = await embedder(text);
      docs.push({ id, text, metadata, vector });
      return id;
    },
    async search(query, { topK = 5 } = {}) {
      const queryVector = await embedder(query);
      return docs
        .map((doc) => ({
          ...doc,
          score: cosineSimilarity(queryVector, doc.vector),
        }))
        .sort((left, right) => right.score - left.score)
        .slice(0, topK);
    },
    size() {
      return docs.length;
    },
  };
}

export function createKeywordRetriever(documents = []) {
  const docs = [...documents];

  return {
    add(document) {
      if (!document?.id || typeof document.text !== "string") {
        throw new Error("Document requires id and text.");
      }
      docs.push(document);
      return document.id;
    },
    search(query, { topK = 5 } = {}) {
      const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
      return docs
        .map((doc) => {
          const body = doc.text.toLowerCase();
          let hits = 0;
          for (const term of terms) {
            if (body.includes(term)) {
              hits += 1;
            }
          }
          return { ...doc, score: hits };
        })
        .filter((doc) => doc.score > 0)
        .sort((left, right) => right.score - left.score)
        .slice(0, topK);
    },
    size() {
      return docs.length;
    },
  };
}
