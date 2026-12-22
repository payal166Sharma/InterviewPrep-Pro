// Core AI layer. Talks to a configurable LLM provider, or falls back to MOCK mode.
// Every public helper returns { data, isMock, note? } so the UI can clearly label mock output.
const config = require('../config');

const isConfigured = () => Boolean(config.ai.apiKey);

async function callLLM(system, messages, maxTokens = 1500) {
  const { provider, apiKey, model, baseUrl } = config.ai;
  if (provider === 'anthropic') {
    const res = await fetch(`${baseUrl || 'https://api.anthropic.com'}/v1/messages`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model, max_tokens: maxTokens, system, messages }),
    });
    if (!res.ok) throw new Error(`Anthropic API ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const json = await res.json();
    return json.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
  }
  // OpenAI or any OpenAI-compatible API
  const res = await fetch(`${baseUrl || 'https://api.openai.com/v1'}/chat/completions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, max_tokens: maxTokens, messages: [{ role: 'system', content: system }, ...messages] }),
  });
  if (!res.ok) throw new Error(`LLM API ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const json = await res.json();
  return json.choices[0].message.content;
}

function extractJSON(text) {
  const cleaned = text.replace(/```json|```/g, '').trim();
  const start = cleaned.search(/[\[{]/);
  const end = Math.max(cleaned.lastIndexOf('}'), cleaned.lastIndexOf(']'));
  return JSON.parse(cleaned.slice(start, end + 1));
}

// Ask the LLM for JSON; if no key or the call fails, use mockFn().
async function generateJSON({ system, prompt, mockFn, maxTokens }) {
  if (isConfigured()) {
    try {
      const text = await callLLM(`${system}\nRespond with valid JSON only. No markdown, no commentary.`, [{ role: 'user', content: prompt }], maxTokens);
      return { data: extractJSON(text), isMock: false };
    } catch (err) {
      console.warn('[AI] Falling back to mock mode:', err.message);
      return { data: await mockFn(), isMock: true, note: 'The AI provider could not be reached, so a mock response is shown.' };
    }
  }
  return { data: await mockFn(), isMock: true, note: 'Mock mode: no AI_API_KEY is configured.' };
}

async function generateText({ system, messages, mockFn, maxTokens }) {
  if (isConfigured()) {
    try {
      return { data: await callLLM(system, messages, maxTokens), isMock: false };
    } catch (err) {
      console.warn('[AI] Falling back to mock mode:', err.message);
      return { data: await mockFn(), isMock: true, note: 'The AI provider could not be reached, so a mock response is shown.' };
    }
  }
  return { data: await mockFn(), isMock: true, note: 'Mock mode: no AI_API_KEY is configured.' };
}

const status = () => ({ mode: isConfigured() ? 'live' : 'mock', provider: isConfigured() ? config.ai.provider : 'mock', model: isConfigured() ? config.ai.model : null });

module.exports = { generateJSON, generateText, isConfigured, status };
