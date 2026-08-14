import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';

const atlasLocalDevPlugin = () => ({
  name: 'atlas-local-dev-plugin',
  configureServer(server: any) {
    server.middlewares.use(async (req: any, res: any, next: any) => {
      // 1. Endpoint para subir imágenes de capas directamente al proyecto local (/public/atlas/...)
      if (req.url === '/api/upload-atlas-image' && req.method === 'POST') {
        let body = '';
        req.on('data', (chunk: any) => { body += chunk.toString(); });
        req.on('end', () => {
          try {
            const { regionId, layerKey, base64Data, fileName } = JSON.parse(body);

            if (!regionId || !layerKey || !base64Data) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              return res.end(JSON.stringify({ error: 'Faltan parámetros requeridos (regionId, layerKey, base64Data)' }));
            }

            // Sanitizar nombres de carpeta y capa
            const safeRegionId = regionId.toLowerCase().replace(/[^a-z0-9_-]/g, '');
            const safeLayerKey = layerKey.toLowerCase().replace(/[^a-z0-9_-]/g, '');

            // Detectar extensión desde mime type o nombre
            let ext = 'png';
            const mimeMatch = base64Data.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,/);
            if (mimeMatch) {
              const detectedExt = mimeMatch[1].toLowerCase();
              if (['png', 'jpeg', 'jpg', 'webp', 'svg+xml'].includes(detectedExt)) {
                ext = detectedExt === 'jpeg' ? 'jpg' : (detectedExt === 'svg+xml' ? 'svg' : detectedExt);
              }
            } else if (fileName) {
              const fileExt = path.extname(fileName).replace('.', '').toLowerCase();
              if (['png', 'jpg', 'jpeg', 'webp', 'svg'].includes(fileExt)) {
                ext = fileExt === 'jpeg' ? 'jpg' : fileExt;
              }
            }

            // Carpeta destino dentro de public/atlas/<regionId>/
            const targetDir = path.resolve(__dirname, 'public/atlas', safeRegionId);
            if (!fs.existsSync(targetDir)) {
              fs.mkdirSync(targetDir, { recursive: true });
            }

            // Nombre de archivo estándar según la convención del proyecto (ej. front-muscles.png)
            const targetFileName = `front-${safeLayerKey}.${ext}`;
            const targetFilePath = path.join(targetDir, targetFileName);

            // Remover el encabezado data:image/...;base64,
            const base64Pure = base64Data.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
            const buffer = Buffer.from(base64Pure, 'base64');

            fs.writeFileSync(targetFilePath, buffer);

            const publicUrl = `/atlas/${safeRegionId}/${targetFileName}?t=${Date.now()}`;

            res.setHeader('Content-Type', 'application/json');
            res.statusCode = 200;
            res.end(JSON.stringify({ 
              success: true, 
              url: publicUrl,
              relativePath: `public/atlas/${safeRegionId}/${targetFileName}`
            }));
          } catch (e: any) {
            console.error('Error al subir imagen de atlas local:', e);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: e.message }));
          }
        });
        return;
      }

      // 2. Endpoint para guardar configuración de capas en src/data/atlasRegions.ts
      if (req.url === '/api/save-region-config' && req.method === 'POST') {
        let body = '';
        req.on('data', (chunk: any) => { body += chunk.toString(); });
        req.on('end', () => {
          try {
            const { regionId, layers, name, icon } = JSON.parse(body);
            const filePath = path.resolve(__dirname, 'src/data/atlasRegions.ts');
            let content = fs.readFileSync(filePath, 'utf-8');

            if (layers) {
              Object.entries(layers).forEach(([layerKey, layerUrl]) => {
                if (typeof layerUrl === 'string') {
                  // Limpiar parámetros de cache busting (?t=...) al guardar en código fuente
                  const cleanUrl = layerUrl.split('?')[0];
                  // Buscar el bloque de la región y reemplazar la capa específica
                  const regionRegex = new RegExp(`(id:\\s*'${regionId}'[\\s\\S]*?layers:\\s*\\{[\\s\\S]*?${layerKey}:\\s*')[^']*(')`, 'g');
                  content = content.replace(regionRegex, `$1${cleanUrl}$2`);
                }
              });
            }

            fs.writeFileSync(filePath, content, 'utf-8');
            res.setHeader('Content-Type', 'application/json');
            res.statusCode = 200;
            res.end(JSON.stringify({ success: true }));
          } catch (e: any) {
            console.error('Error al actualizar atlasRegions.ts:', e);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: e.message }));
          }
        });
        return;
      }

      // 3. Endpoint para guardar coordenadas de puntos
      if (req.url === '/api/save-coordinates' && req.method === 'POST') {
        let body = '';
        req.on('data', (chunk: any) => { body += chunk.toString(); });
        req.on('end', () => {
          try {
            const updates = JSON.parse(body);
            const filePath = path.resolve(__dirname, 'src/data/atlasRegions.ts');
            let content = fs.readFileSync(filePath, 'utf-8');
            
            updates.forEach((update: {id: string, x: number, y: number}) => {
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
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: e.message }));
          }
        });
        return;
      }

      next();
    });
  }
});

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), atlasLocalDevPlugin()],
  server: {
    port: 3000,
    host: true
  }
});

