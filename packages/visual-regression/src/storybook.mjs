import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

/** Serves a built Storybook on a free loopback port. */
async function serve(root) {
  const server = createServer((request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname));
    let file = join(root, path);
    if (file !== root && !file.startsWith(root + sep) && file !== root + sep) {
      response.writeHead(403).end();
      return;
    }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, {
      'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
    });
    createReadStream(file).pipe(response);
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    close: () => {
      server.close();
      server.closeAllConnections();
    },
  };
}

/** Opens a Storybook given as a URL or a build folder, and reads its list of stories. */
export async function openStorybook(source) {
  const isUrl = /^https?:/.test(source);
  if (!isUrl && !existsSync(join(source, 'index.json'))) {
    throw new Error(`no built Storybook in ${source}. Build it first, or pass a URL.`);
  }
  const { url, close } = isUrl
    ? { url: source.replace(/\/$/, ''), close: () => {} }
    : await serve(source);
  try {
    const response = await fetch(`${url}/index.json`);
    if (!response.ok) throw new Error(`${url}/index.json answered ${response.status}`);
    const { entries } = await response.json();
    return { url, close, stories: Object.values(entries).filter((e) => e.type === 'story') };
  } catch (error) {
    close();
    throw error;
  }
}
