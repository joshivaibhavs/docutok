import { Router, json as jsonBodyParser } from 'express';
import { llmModel, queryVectorStore } from './utils';
import { Ollama } from '@llamaindex/ollama';

const chatRouter = Router();

chatRouter.use(jsonBodyParser());

const conversationHistory: { [sessionId: string]: { role: 'user' | 'assistant'; content: string; vectorStoreResponse?: string }[] } = {};

const client = new Ollama({
  model: llmModel,
});

chatRouter.post('/', async (req, res) => {
  const { message, sessionId } = req.body;
  let vectorQuery = '';
  try {
    vectorQuery = await queryVectorStore(sessionId, message);
  } catch (err) {
    return res.status(400).json({ error: 'Error querying vector store: ' + (err as Error).message });
  }
  // Set headers for streaming
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  if (!conversationHistory[sessionId]) conversationHistory[sessionId] = [];
  conversationHistory[sessionId].push({ role: 'user', content: message, vectorStoreResponse: vectorQuery });
  const messages = conversationHistory[sessionId].map(({ role, content, vectorStoreResponse }) => ({
    role,
    content: (vectorStoreResponse ? `context:\n${vectorStoreResponse}` : '') + `\nquestion:${content}`,
  }));
  const response = await client.chat({
    messages,
    stream: true,
  });
  let assistantResponse = '';
  for await (const part of response) {
    assistantResponse += part.delta;
    res.write(`data: ${JSON.stringify({ content: part.delta })}\n\n`);
  }
  conversationHistory[sessionId].push({ role: 'assistant', content: assistantResponse });
  res.write(`data: [DONE]\n\n`);
  res.end();
});

export default chatRouter;
