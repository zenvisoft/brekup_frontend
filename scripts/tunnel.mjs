/**
 * npm run tunnel: puts the app on a public https address through ngrok, so any phone or computer can use it.
 * Builds the app, serves the build and starts ngrok. The backend must already be running.
 */
import { spawn } from 'node:child_process';
import { build, preview } from 'vite';

const PORT = 5175;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const json = (url) => fetch(url, { signal: AbortSignal.timeout(2000) }).then((r) => r.json()).catch(() => null);
const stop = (message) => {
  console.error(`\n  ${message}\n`);
  process.exit(1);
};

if (!(await json('http://localhost:4000/api/health'))?.ok) {
  stop('The backend is not running. In another terminal:  cd ..\\brekup_backend  then  npm.cmd run dev');
}

console.log('\n  Building the app…');
await build({ logLevel: 'error' });
const server = await preview({ logLevel: 'error' }).catch((e) => stop(`Could not start on port ${PORT}: ${e.message}`));

let output = '';
const ngrok = spawn(`ngrok http 127.0.0.1:${PORT} --log=stdout --log-format=logfmt`, { shell: true });
ngrok.stdout.on('data', (d) => (output += d));
ngrok.stderr.on('data', (d) => (output += d));
ngrok.on('exit', () => {
  const reason = [...new Set(output.match(/ERR_NGROK_\d+/g) ?? [])].join(', ');
  const lines = output.split('\n').filter((l) => /err|not recognized|not found/i.test(l) && !/err=nil/.test(l)).slice(-4).join('\n  ');
  stop(`ngrok stopped. ${reason}\n  ${lines || 'Try "ngrok http 5175" to see why.'}`);
});
process.on('exit', () => ngrok.kill());
process.on('SIGINT', () => process.exit(0));

// ngrok reports its address on a local page. 4040 is the usual port; it moves up if that is taken.
const findAddress = async () => {
  for (const port of [4040, 4041, 4042]) {
    const found = (await json(`http://127.0.0.1:${port}/api/tunnels`))?.tunnels?.find((t) => t.config?.addr?.includes(String(PORT)) && t.public_url.startsWith('https'));
    if (found) return found.public_url;
  }
  return null;
};
let url = null;
for (let i = 0; i < 40 && !url; i++) {
  await wait(500);
  url = await findAddress();
}
if (!url) stop('ngrok started but gave no address. Try "ngrok http 5175" to see what it says.');

console.log(`
  Your app is online:   ${url}

  - Open that link on any device, on any network. The first time, ngrok shows a page: tap "Visit Site".
  - For Google sign-in there, add ${url} to "Authorized JavaScript origins" in Google Cloud.
  - Keep this window and the backend window open. Press Ctrl + C to take the app offline.
  - After changing code, stop this and run it again.
`);
void server;
