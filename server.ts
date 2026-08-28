import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { analyzeFloorPlanImage, editImageWithAI, answerProjectChatWithAI } from './server/geminiHandler.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health check endpoint for Cloud Run
app.get('/healthz', (_req, res) => {
  res.status(200).send('OK');
});

// API: AI Real Estate Concierge Chat
app.post('/api/gemini/chat', async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, error: 'Thiếu tin nhắn người dùng' });
    }
    const result = await answerProjectChatWithAI(message, history || []);
    return res.json(result);
  } catch (error: any) {
    console.error('Error in /api/gemini/chat:', error);
    return res.status(500).json({ success: false, error: error.message || 'Lỗi khi xử lý chatbot AI' });
  }
});

// API: Analyze Floor Plan / Architecture with Gemini Vision
app.post('/api/gemini/analyze-layout', async (req, res) => {
  try {
    const { imageData, customInstruction } = req.body;
    if (!imageData) {
      return res.status(400).json({ success: false, error: 'Thiếu dữ liệu hình ảnh' });
    }
    const result = await analyzeFloorPlanImage(imageData, customInstruction);
    return res.json({ success: true, data: result });
  } catch (error: any) {
    console.error('Error in /api/gemini/analyze-layout:', error);
    return res.status(500).json({ success: false, error: error.message || 'Lỗi khi phân tích bản vẽ bằng AI' });
  }
});

// API: Edit / Enhance Image with Gemini
app.post('/api/gemini/edit-image', async (req, res) => {
  try {
    const { imageData, prompt } = req.body;
    if (!imageData || !prompt) {
      return res.status(400).json({ success: false, error: 'Thiếu hình ảnh hoặc câu lệnh yêu cầu' });
    }
    const result = await editImageWithAI(imageData, prompt);
    return res.json(result);
  } catch (error: any) {
    console.error('Error in /api/gemini/edit-image:', error);
    return res.status(500).json({ success: false, error: error.message || 'Lỗi khi chỉnh sửa ảnh bằng AI' });
  }
});

// Serve static assets in production
app.use(express.static(path.join(__dirname, 'dist')));

// Fallback for SPA routing
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});

