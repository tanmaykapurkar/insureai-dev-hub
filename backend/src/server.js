import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import projectsRouter from './routes/projects.js';
import documentsRouter from './routes/documents.js';
import testcasesRouter from './routes/testcases.js';
import chatRouter from './routes/chat.js';
import roadmapRouter from './routes/roadmap.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'InsureAI Developer Hub API is running' });
});

// Routes
app.use('/api/projects', projectsRouter);
app.use('/api/documents', documentsRouter);
app.use('/api/testcases', testcasesRouter);
app.use('/api/chat', chatRouter);
app.use('/api/roadmap', roadmapRouter);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`🚀 InsureAI Developer Hub API running on http://localhost:${PORT}`);
});

export default app;
