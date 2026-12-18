#!/usr/bin/env node
/** macOS · 取 Wi‑Fi（en0）IPv4，避免 Expo 误播 169.254 链路本地（en8 USB 等）。 */
import { execSync } from 'node:child_process';

function ifaddr(name) {
  try {
    return execSync(`ipconfig getifaddr ${name}`, { encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}

const ip = ifaddr('en0') || ifaddr('en1');
if (!ip || ip.startsWith('169.254.')) {
  console.error('[resolve-wifi-lan-ip] 无可用 Wi‑Fi IP（请连局域网 Wi‑Fi，勿只靠 USB）');
  process.exit(1);
}
process.stdout.write(ip);