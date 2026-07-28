import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';

const saveCoordinatesPlugin = () => ({
  name: 'save-coordinates',
  configureServer(server: any) {
    server.middlewares.use(async (req: any, res: any, next: any) => {
      if (req.url === '/api/save-coordinates' && req.method === 'POST') {
        let body = '';
        req.on('data', (chunk: any) => { body += chunk.toString(); });
        req.on('end', () => {
          try {
            const updates = JSON.parse(body);
            const filePath = path.resolve(__dirname, 'src/data/atlasRegions.ts');
            let content = fs.readFileSync(filePath, 'utf-8');
            
            updates.forEach((update: {id: string, x: number, y: number}) => {
              // Encuentra la estructura por id y reemplaza solo sus valores x, y
              const regex = new RegExp(`(id:\\s*'${update.id}'[\\s\\S]*?position:\\s*\\{\\s*x:\\s*)\\d+(,\\s*y:\\s*)\\d+(\\s*\\})`, 'g');
              content = content.replace(regex, `$1${update.x}$2${update.y}$3`);
            });

            fs.writeFileSync(filePath, content, 'utf-8');
            res.setHeader('Content-Type', 'application/json');
            res.statusCode = 200;
            res.end(JSON.stringify({ success: true }));
          } catch (e: any) {
            console.error(e);
            res.statusCode = 500;
            res.end(JSON.stringify({ error: e.message }));
          }
        });
      } else {
        next();
      }
    });
  }
});

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), saveCoordinatesPlugin()],
  server: {
    port: 3000,
    host: true
  }
});
