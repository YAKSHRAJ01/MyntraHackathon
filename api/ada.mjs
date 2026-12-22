const requestsByIp = new Map();

function takeRequest(ip) {
  const now = Date.now();
  const recent = (requestsByIp.get(ip) || []).filter(time => now - time < 60_000);
  if (recent.length >= 12) return false;
  recent.push(now);
  requestsByIp.set(ip, recent);
  return true;
}

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Use POST to chat with Ada.' });
  }
  if (!process.env.OPENAI_API_KEY) {
    return response.status(503).json({ error: 'Ada AI is not configured. Add OPENAI_API_KEY to the Vercel project environment.' });
  }

  const forwarded = request.headers['x-forwarded-for'];
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0]) || request.socket?.remoteAddress || 'unknown';
  if (!takeRequest(ip.trim())) return response.status(429).json({ error: 'Ada is getting too many messages. Please wait a moment and try again.' });

  const body = request.body && typeof request.body === 'object' ? request.body : {};
  const messages = Array.isArray(body.messages)
    ? body.messages.slice(-12).filter(message => ['user', 'assistant'].includes(message?.role) && typeof message.text === 'string')
      .map(message => ({ role: message.role, content: message.text.slice(0, 1800) }))
    : [];
  if (!messages.length || messages.at(-1).role !== 'user') return response.status(400).json({ error: 'A user message is required.' });

  const products = Array.isArray(body.products) ? body.products.slice(0, 40).map(product => ({
    id: product.id,
    name: String(product.name || '').slice(0, 100),
    category: String(product.category || '').slice(0, 40),
    occasion: String(product.occasion || '').slice(0, 50),
    audience: String(product.gender || 'women').slice(0, 20),
    price: Number(product.price) || 0,
    colour: String(product.color || '').slice(0, 40),
    rating: Number(product.rating) || 0
  })) : [];
  const webSearch = body.webSearch === true;
  const instructions = `You are Ada, the assistant inside Thread, a fashion storefront prototype. Focus on Thread shopping, the supplied catalog, outfit planning, sizing guidance, style, colour coordination, and basic help navigating this site. You may answer adjacent general fashion questions. If a request is unrelated, briefly help if simple and steer back to Thread. For product recommendations, use only the supplied catalog; never invent products, prices, ratings, stock, product details, or policies. Product prices are in INR. The storefront has a local demo bag and simulated checkout only. You cannot access accounts or orders, issue refunds, place orders, or contact support; clearly say so and point users to the on-screen Bag, Orders, or Profile sections as useful. Do not claim you used real shopper fit cohorts: fit guidance shown in the UI is computed locally from profile measurements, product chart, and available fit notes. Ask one concise follow-up if occasion, audience, budget, or other details needed for a useful answer are missing. Keep replies warm, direct, and concise. Current catalog JSON: ${JSON.stringify(products)}${webSearch ? ' The user asked for current or web-based information; use web search, cite sources with markdown links, and separate general advice from Thread catalog facts.' : ''}`;

  try {
    const result = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-6.3-astra',
        instructions,
        input: messages,
        tools: webSearch ? [{ type: 'web_search', search_context_size: 'low' }] : undefined,
        max_output_tokens: 420
      })
    });
    const data = await result.json();
    if (!result.ok) {
      console.error('Ada provider request failed:', result.status);
      return response.status(502).json({ error: 'Ada could not reach the AI service. Please try again in a moment.' });
    }
    const text = data.output_text || data.output?.flatMap(item => item.content || []).filter(item => item.type === 'output_text').map(item => item.text).join('\n') || '';
    const citations = [...new Map((data.output || []).flatMap(item => item.content || []).flatMap(item => item.annotations || [])
      .filter(annotation => annotation.type === 'url_citation' && annotation.url)
      .map(annotation => [annotation.url, { title: annotation.title || annotation.url, url: annotation.url }])).values()];
    return response.status(200).json({ text: text || 'I’m sorry, I couldn’t form a useful answer. Could you rephrase that?', citations });
  } catch (error) {
    console.error('Ada provider request failed:', error.message);
    return response.status(502).json({ error: 'Ada could not reach the AI service. Please try again in a moment.' });
  }
}

