#!/usr/bin/env node
/**
 * 局域网 Expo Metro — 固定 Wi‑Fi IP 广播（REACT_NATIVE_PACKAGER_HOSTNAME），避免误用 169.254。
 */
import { spawn, spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const consumerRoot = resolve(__dirname, '..');
const resolveIpScript = resolve(__dirname, 'resolve-wifi-lan-ip.mjs');
const port = process.env.RCT_METRO_PORT || process.env.EXPO_DEV_SERVER_PORT || '8081';

function wifiLanIp() {
  if (process.env.REACT_NATIVE_PACKAGER_HOSTNAME) {
    return process.env.REACT_NATIVE_PACKAGER_HOSTNAME.trim();
  }
  const out = spawnSync(process.execPath, [resolveIpScript], { encoding: 'utf8' });
  if (out.status !== 0) {
    process.stderr.write(out.stderr || '');
    process.exit(out.status ?? 1);
  }
  return out.stdout.trim();
}

const lanIp = wifiLanIp();
console.log(`[metro] LAN · exp://${lanIp}:${port} · REACT_NATIVE_PACKAGER_HOSTNAME=${lanIp}`);

const child = spawn(
  'npx',
  ['expo', 'start', '--port', String(port), '--host', 'lan', ...process.argv.slice(2)],
  {
    cwd: consumerRoot,
    env: {
      ...process.env,
      EXPO_PUBLIC_USE_RN_FETCH: process.env.EXPO_PUBLIC_USE_RN_FETCH ?? '1',
      REACT_NATIVE_PACKAGER_HOSTNAME: lanIp,
    },
    stdio: 'inherit',
  },
);

child.on('exit', (code) => process.exit(code ?? 1));