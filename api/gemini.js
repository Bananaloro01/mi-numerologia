export default async function handler(req, res) {
    // Solo permitir peticiones POST
    if (req.method !== 'POST') {
        return res.status(405).json({ error: { message: 'Method Not Allowed' } });
    }

    // Variable de entorno en Vercel: GROQ_API_KEY
    const API_KEY = process.env.GROQ_API_KEY;
    if (!API_KEY) {
        return res.status(500).json({ error: { message: 'Falta configurar GROQ_API_KEY en Vercel.' } });
    }

    try {
        // Extraemos prompt y systemInstruction del payload que ya envía tu index.html
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const promptText =
            body?.contents?.[0]?.parts?.[0]?.text ||
            body?.prompt ||
            '';
        const systemText =
            body?.systemInstruction?.parts?.[0]?.text ||
            'Responde en español con formato Markdown.';

        if (!promptText) {
            return res.status(400).json({ error: { message: 'Falta el texto del prompt.' } });
        }

        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                messages: [
                    { role: 'system', content: systemText },
                    { role: 'user', content: promptText }
                ],
                temperature: 0.7
            })
        });

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                error: { message: data?.error?.message || 'Error en Groq API' }
            });
        }

        const text = data?.choices?.[0]?.message?.content || '';

        // Devolvemos la misma estructura que espera tu index.html (candidates[0].content.parts[0].text)
        return res.status(200).json({
            candidates: [
                {
                    content: {
                        parts: [{ text }]
                    }
                }
            ]
        });
    } catch (error) {
        return res.status(500).json({ error: { message: error.message } });
    }
}
