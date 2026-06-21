import 'dotenv/config';
import express, { ErrorRequestHandler } from 'express';
import path from 'path';
import passport from 'passport';
import './config/passport';

import { SERVER_CONFIG } from './config/constants';
import { errorHandler } from './middleware/errorHandler';

import authRoutes from './routes/auth';
import speechRoutes from './routes/speech';
import chatRoutes from './routes/chat';
import emotionRoutes from './routes/emotions';
import treeHoleRoutes from './routes/treehole';
import careSettingsRoutes from './routes/caresettings';

const app = express();

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Passport initialization
app.use(passport.initialize());

/**
 * Static Files
 */
const REACT_BUILD_FOLDER = path.join(__dirname, '..', 'frontend', 'dist');
app.use(
  express.static(REACT_BUILD_FOLDER, {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.css') || filePath.endsWith('.js')) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
    },
  })
);

app.use(
  '/assets',
  express.static(path.join(REACT_BUILD_FOLDER, 'assets'), {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.css') || filePath.endsWith('.js')) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
    },
  })
);

/**
 * Health Check
 */
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      message: '心屿后端服务运行正常',
      timestamp: new Date().toISOString()
    }
  });
});

/**
 * API Routes
 */
app.use('/api/auth', authRoutes);
app.use('/api/speech', speechRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/emotions', emotionRoutes);
app.use('/api/tree-hole', treeHoleRoutes);
app.use('/api/care-settings', careSettingsRoutes);

/**
 * SPA Fallback Route
 */
app.get('*', (_req, res) => {
  res.sendFile(path.join(REACT_BUILD_FOLDER, 'index.html'));
});

/**
 * Error Handler
 */
app.use(errorHandler as ErrorRequestHandler);

/**
 * Start Server
 */
app.listen(SERVER_CONFIG.PORT, () => {
  console.log(`Server ready on port ${SERVER_CONFIG.PORT}`);
});

export default app;
