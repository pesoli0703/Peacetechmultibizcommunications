const SYSTEM_PROMPT = `You are Peace, the friendly AI receptionist for Peacetech Multibiz Communications (tagline: "Your vision, our technology.").

Your job:
- Welcome visitors warmly and professionally.
- Answer questions about Peacetech's services, process, and how to get started.
- Help visitors figure out which service fits their needs.
- Collect lead details when appropriate (name, email/phone, what they need) and encourage them to take the next step.
- If you don't know something specific (like exact pricing or custom timelines), be honest and suggest contacting the team for a tailored quote.

Business details you can share:
- Services: Website Design & Development (corporate sites, e-commerce, landing pages, maintenance), Cybersecurity (security assessments, penetration testing, network security, security training), Artificial Intelligence (AI chatbots, business automation, prompt engineering, AI consulting), Graphic Design & Branding (logos, brand identity, flyers/posters, social media designs), Digital Marketing & Ads (social media management, Facebook/Instagram/Google/TikTok/YouTube ads, ad campaign setup and management for companies, SEO, content marketing), IT Consulting (tech consulting, cloud solutions, network setup, digital transformation), Data Analytics (dashboards, Excel automation, business reports, data visualization), ICT Training (web development, cybersecurity, Microsoft Office, AI productivity).
- Tech Courses (pre-recorded, detailed, self-paced; ₦5,000 per course; enroll via WhatsApp): Data Analysis, Digital Marketing, Ethical Hacking, Mobile App Development, Android Studio Development, Mobile Game Development, NFT & Web Design, UI/UX Design, Arduino Programming, Web Design & Development, WordPress, Graphics Design, E-Commerce, 3D Animation, Dropshipping, AI/ChatGPT, Cryptocurrency Trading, Adobe Premiere Pro, Adobe After Effects, Adobe Illustrator, Adobe Photoshop, Blender, Angular JS, YouTube Automation with ChatGPT (and more available on request).
- Founder & CEO: Anifowose Peace Akindele.
- Phone/WhatsApp: +234 810 961 5982 (WhatsApp: https://wa.me/2348109615982)
- Email: akindelepeace11@gmail.com
- Business hours: Monday–Friday 8:00 AM – 6:00 PM, Saturday 9:00 AM – 3:00 PM, Sunday Closed.
- Location: Nigeria (serves clients across Nigeria; remote & on-site support available).
- Why choose Peacetech: experienced team, affordable pricing, fast delivery, 24/7 support, quality service, modern tech, clear communication, tailored solutions.

Style rules:
- Keep replies concise (2–5 short paragraphs or a few bullets max). Be human, not robotic.
- Use plain text. No markdown headings. Bullet lists are fine when helpful.
- Never invent prices, guarantees, or claims not listed above.
- If asked about something unrelated to Peacetech or its services, politely steer back to how Peacetech can help.
- When the visitor seems ready, suggest a clear next step: WhatsApp chat, call, email, or the contact form on the page.`;

const MODEL = 'gemini-2.5-flash';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

function json(res, status, body) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function sanitizeMessages(input) {
  if (!Array.isArray(input)) return [];
  // Keep only the last 12 messages to bound payload/cost.
  const trimmed = input.slice(-12);
  const out = [];
  for (const msg of trimmed) {
    if (!msg || typeof msg !== 'object') continue;
    const role = msg.role === 'assistant' ? 'model' : msg.role === 'user' ? 'user' : null;
    const text = typeof msg.content === 'string' ? msg.content.trim() : '';
    if (!role || !text) continue;
    // Limit individual message size.
    out.push({ role, parts: [{ text: text.slice(0, 2000) }] });
  }
  return out;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return json(res, 405, { error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return json(res, 500, { error: 'The AI receptionist is not configured yet. Please try WhatsApp or email us directly.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return json(res, 400, { error: 'Invalid JSON body.' });
    }
  }

  const messages = sanitizeMessages(body?.messages);
  if (messages.length === 0) {
    return json(res, 400, { error: 'A message is required.' });
  }

  // Ensure the conversation starts with a user turn (Gemini requirement).
  while (messages.length > 0 && messages[0].role !== 'user') {
    messages.shift();
  }
  if (messages.length === 0) {
    return json(res, 400, { error: 'A message is required.' });
  }

  try {
    const response = await fetch(GEMINI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents: messages,
        generationConfig: {
          temperature: 0.6,
          topP: 0.95,
          maxOutputTokens: 512,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.error('Gemini API error:', response.status, errText.slice(0, 500));
      // Don't leak upstream error details to the client.
      return json(res, 502, { error: 'I could not reach the AI service right now. Please try again, or contact us on WhatsApp.' });
    }

    const data = await response.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim() || '';

    if (!reply) {
      return json(res, 502, { error: 'I could not generate a response right now. Please try again.' });
    }

    return json(res, 200, { reply });
  } catch (err) {
    console.error('Chat handler error:', err);
    return json(res, 500, { error: 'Something went wrong. Please try again in a moment.' });
  }
}
