import { Ollama, OllamaEmbedding } from '@llamaindex/ollama';
import { Document, Settings, VectorStoreIndex } from 'llamaindex';

export const embeddingModel = 'llama3.2';
export const llmModel = 'llama3.2';

const vectorMap = new Map<string, VectorStoreIndex>();

Settings.llm = new Ollama({ model: llmModel });
Settings.embedModel = new OllamaEmbedding({ model: embeddingModel });

export const vectorizeDocument = async (text: string, sessionId: string, metadata: { [key: string]: string }) => {
  const document = new Document({ text, metadata, id_: sessionId });
  const index = await VectorStoreIndex.fromDocuments([document]);
  vectorMap.set(sessionId, index);
  return index;
};

export const queryVectorStore = async (sessionId: string, query: string) => {
  if (!vectorMap.has(sessionId)) {
    throw new Error('No vector store found for this session ID');
  }
  const index = vectorMap.get(sessionId)!;
  const response = await index.asQueryEngine().query({ query });
  return response.toString();
};
