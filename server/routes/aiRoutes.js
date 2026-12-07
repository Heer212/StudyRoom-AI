import express from 'express';
import { GoogleGenAI } from '@google/genai';
import StudyRoom from '../models/StudyRoom.js';
import User from '../models/User.js';
import { protect } from '../middleware/protect.js';

const router = express.Router();

const FREE_DAILY_LIMIT = 10;

const ACTIONS = {
  ask: (s) => s,
  explain: (s) => `Explain this in simple language a beginner can follow, with one everyday example: ${s}`,
  summarize: (s) => `Summarize the following topic or notes into clear key points a student can revise quickly:\n${s}`,
  quiz: (s) => `Create a 5-question multiple-choice quiz on: ${s}. Give 4 options (A to D) per question, then list the correct answers with a one-line explanation at the end.`,
  practice: (s) => `Create 5 practice questions (a mix of short-answer and problem-solving) on: ${s}. Do not give the answers yet. End by offering to share them.`,
  plan: (s) => `Create a simple week-by-week study plan for: ${s}. Keep each week to 3 or 4 concrete tasks.`,
};

const todayKey = () => new Date().toISOString().slice(0, 10); // UTC day
const isPremiumUser = (u) => u.subscription?.plan === 'premium' && u.subscription?.endDate > new Date();

// How many questions the user has used today
router.get('/usage', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const used = user.aiUsage?.date === todayKey() ? user.aiUsage.count : 0;
    res.json({ used, limit: isPremiumUser(user) ? null : FREE_DAILY_LIMIT });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Ask the AI tutor inside a room
router.post('/:roomId', protect, async (req, res) => {
  try {
    const { action = 'ask', message = '', history = [] } = req.body;

    if (!ACTIONS[action]) return res.status(400).json({ error: 'Invalid action' });

    const text = String(message).trim().slice(0, 2000);
    if (action === 'ask' && !text) return res.status(400).json({ error: 'Please type a question' });

    const room = await StudyRoom.findById(req.params.roomId);
    if (!room) return res.status(404).json({ error: 'Room not found' });

    const isMember = room.members.some((id) => id.toString() === req.user._id.toString());
    if (!isMember) return res.status(403).json({ error: 'Join this room to use the AI tutor' });

    // Daily limit for free users
    const user = await User.findById(req.user._id);
    const today = todayKey();
    if (user.aiUsage?.date !== today) user.aiUsage = { date: today, count: 0 };
    const premium = isPremiumUser(user);

    if (!premium && user.aiUsage.count >= FREE_DAILY_LIMIT) {
      return res.status(429).json({
        error: `You've used your ${FREE_DAILY_LIMIT} free AI questions for today. Upgrade for unlimited questions.`,
        code: 'AI_LIMIT',
      });
    }

    const topics = (room.topics || []).join(', ') || 'general study';
    const subject = text || `the topics of this study room (${topics})`;

    // Keep the last few turns for context, and make sure it starts with a user turn
    const cleanHistory = (Array.isArray(history) ? history : [])
      .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string' && m.text.trim())
      .slice(-8)
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text.slice(0, 2000) }],
      }));
    while (cleanHistory.length && cleanHistory[0].role !== 'user') cleanHistory.shift();

    const contents = [...cleanHistory, { role: 'user', parts: [{ text: ACTIONS[action](subject) }] }];

    const systemInstruction =
      `You are a friendly, accurate study tutor inside a study room called "${room.name}". ` +
      `The room's topics are: ${topics}. ` +
      (room.description ? `Room description: ${room.description}. ` : '') +
      `Help students understand the material, explain step by step, and keep answers focused. ` +
      `If asked something unrelated to studying, politely steer back to the room's topics. ` +
      `Reply in plain text only. Do not use markdown symbols such as ** or #. ` +
      `Use short paragraphs, and simple numbered lines (1., 2.) or dashes for lists.`;

    // Created here so a missing key can't crash the whole server on startup
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
      contents,
      config: { systemInstruction },
    });

    const reply = response.text;
    if (!reply) {
      return res.status(502).json({ error: 'The AI returned an empty answer. Please try again.' });
    }

    // Only count successful answers against the daily limit
    user.aiUsage.count += 1;
    await user.save();

    res.json({ reply, used: user.aiUsage.count, limit: premium ? null : FREE_DAILY_LIMIT });
  } catch (err) {
    console.error('AI error:', err.message);
    if (err.status === 429) {
      return res.status(429).json({ error: 'The AI is busy right now. Please try again in a minute.' });
    }
    res.status(500).json({ error: 'The AI could not answer right now. Please try again.' });
  }
});

export default router;