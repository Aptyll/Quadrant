/**
 * Simple development server for Quadrant.
 * Serves static files with proper MIME types for ES modules.
 */

import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3000;

// Serve static files
app.use(express.static(__dirname));

// Start server
app.listen(PORT, () => {
  console.log(`Quadrant dev server running at http://localhost:${PORT}`);
  console.log('Open http://localhost:3000 in your browser');
});
