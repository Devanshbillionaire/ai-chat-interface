// ─── AI API Service ────────────────────────────────────────────────────────────
// Handles all communication with the AI backend.
// Supports both streaming and non-streaming responses.
// No API logic should exist outside this file.

import { API_ERRORS } from '../constants/index.js';

/**
 * Custom error class for API errors
 */
export class ApiError extends Error {
  constructor(status, message, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

/**
 * Parse an API error response
 */
const parseApiError = async (response) => {
  const status = response.status;
  const userMessage = API_ERRORS[status] || `Unexpected error (${status})`;

  let details = null;
  try {
    const body = await response.json();
    details = body?.error?.message || body?.message || null;
  } catch {
    // ignore parse errors
  }

  return new ApiError(status, details || userMessage, details);
};

/**
 * Send a message and get a non-streaming response
 */
export const sendMessage = async ({ apiUrl, apiKey, model, messages, temperature, maxTokens, topP, signal }) => {
  if (!apiUrl) throw new ApiError(0, 'API URL is not configured. Please check your settings.');
  if (!apiKey) throw new ApiError(0, 'API key is not configured. Please check your settings.');

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'x-api-key': apiKey, // Some APIs use this header
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
      top_p: topP,
      stream: false,
    }),
    signal,
  });

  if (!response.ok) {
    throw await parseApiError(response);
  }

  const data = await response.json();

  // Normalize response across different API providers
  const content =
    data?.choices?.[0]?.message?.content || // OpenAI format
    data?.content?.[0]?.text || // Anthropic format
    data?.candidates?.[0]?.content?.parts?.[0]?.text || // Google format
    data?.message || // Generic format
    '';

  const usage = data?.usage || null;

  return { content, usage };
};

/**
 * Send a message and stream the response via Server-Sent Events
 * @param {object} params
 * @param {function} onChunk - Called with each text chunk
 * @param {function} onDone - Called when streaming is complete
 * @param {function} onError - Called on error
 */
export const sendMessageStream = async ({
  apiUrl,
  apiKey,
  model,
  messages,
  temperature,
  maxTokens,
  topP,
  signal,
  onChunk,
  onDone,
  onError,
}) => {
  if (!apiUrl) {
    onError?.(new ApiError(0, 'API URL is not configured. Please check your settings.'));
    return;
  }
  if (!apiKey) {
    onError?.(new ApiError(0, 'API key is not configured. Please check your settings.'));
    return;
  }

  let response;
  try {
    response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'x-api-key': apiKey,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
        top_p: topP,
        stream: true,
      }),
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      onDone?.('');
      return;
    }
    onError?.(new ApiError(0, 'Network error. Please check your connection.'));
    return;
  }

  if (!response.ok) {
    const err = await parseApiError(response);
    onError?.(err);
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let fullContent = '';
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop(); // Keep incomplete line in buffer

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data: ')) continue;

        const data = trimmed.slice(6);
        if (data === '[DONE]') {
          onDone?.(fullContent);
          return;
        }

        try {
          const parsed = JSON.parse(data);

          // OpenAI format
          const chunk = parsed?.choices?.[0]?.delta?.content;
          if (chunk) {
            fullContent += chunk;
            onChunk?.(chunk, fullContent);
          }
        } catch {
          // Ignore malformed JSON chunks
        }
      }
    }
  } catch (err) {
    if (err.name === 'AbortError') {
      onDone?.(fullContent);
      return;
    }
    onError?.(err);
    return;
  }

  onDone?.(fullContent);
};

/**
 * Test API connectivity
 */
export const testConnection = async ({ apiUrl, apiKey, model }) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const { content } = await sendMessage({
      apiUrl,
      apiKey,
      model,
      messages: [{ role: 'user', content: 'Reply with just "OK".' }],
      temperature: 0,
      maxTokens: 10,
      topP: 1,
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return { success: true, content };
  } catch (err) {
    clearTimeout(timeout);
    throw err;
  }
};
