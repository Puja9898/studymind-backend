const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

const GEMINI_KEY = process.env.GEMINI_KEY;

app.post('/chat', async (req, res) => {
  try {
    const { contents, system_instruction } = req.body;

    console.log('Request received, contents length:', contents?.length);

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction,
          contents,
          generationConfig: {
            maxOutputTokens: 1024,
            temperature: 0.7
          }
        })
      }
    );

    const data = await geminiRes.json();
    console.log('Gemini response status:', geminiRes.status);
    console.log('Gemini data:', JSON.stringify(data).slice(0, 300));

    if (!geminiRes.ok) {
      return res.status(500).json({ error: data.error?.message || 'Gemini API error' });
    }

    res.json(data);
  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/', (req, res) => res.send('StudyMind API is running ✅'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
