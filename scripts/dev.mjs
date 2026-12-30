import { spawn, spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const IS_WINDOWS = process.platform === 'win32';
const USE_COLOR = Boolean(process.stdout.isTTY);

const SERVICES = [
  { name: 'API', script: 'dev:api', color: '\x1b[36m' },
  { name: 'WEB', script: 'dev:web', color: '\x1b[32m' },
];

const RESET = '\x1b[0m';
const children = [];
let shuttingDown = false;

function formatPrefix(service) {
  return USE_COLOR ? `${service.color}[${service.name}]${RESET} ` : `[${service.name}] `;
}

function pipeWithPrefix(stream, target, prefix) {
  if (!stream) return;
  let buffer = '';
  stream.setEncoding('utf8');
  stream.on('data', (chunk) => {
    buffer += chunk;
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      target.write(`${prefix}${line}\n`);
    }
  });
  stream.on('end', () => {
    if (buffer.length > 0) {
      target.write(`${prefix}${buffer}\n`);
      buffer = '';
    }
  });
}

function spawnNpmScript(scriptName) {
  const npmExecPath = process.env.npm_execpath;
  const env = {
    ...process.env,
    ...(USE_COLOR ? { FORCE_COLOR: '1' } : {}),
  };

  const baseOptions = {
    cwd: ROOT_DIR,
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: !IS_WINDOWS,
  };

  if (npmExecPath && npmExecPath.endsWith('.js')) {
    return spawn(process.execPath, [npmExecPath, 'run', scriptName], baseOptions);
  }

  if (IS_WINDOWS) {
    return spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', `npm run ${scriptName}`], baseOptions);
  }

  return spawn('npm', ['run', scriptName], baseOptions);
}

function terminateChild(child) {
  if (!child || child.exitCode !== null || child.signalCode !== null || !child.pid) {
    return;
  }
  if (IS_WINDOWS) {
    spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore' });
  } else {
    try {
      process.kill(-child.pid, 'SIGTERM');
    } catch {
      try {
        child.kill('SIGTERM');
      } catch {
        // Process already exited.
      }
    }
  }
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    terminateChild(child);
  }
  process.exit(exitCode);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
if (IS_WINDOWS) {
  process.on('SIGBREAK', () => shutdown(0));
}

for (const service of SERVICES) {
  const prefix = formatPrefix(service);
  const child = spawnNpmScript(service.script);
  children.push(child);

  pipeWithPrefix(child.stdout, process.stdout, prefix);
  pipeWithPrefix(child.stderr, process.stderr, prefix);

  child.on('error', (err) => {
    process.stderr.write(`${prefix}Khong the khoi chay ${service.script}: ${err.message}\n`);
    shutdown(1);
  });

  child.on('exit', (code, signal) => {
    if (shuttingDown) return;
    const reason = signal ? `signal ${signal}` : `ma thoat ${code ?? 0}`;
    process.stderr.write(`${prefix}Da dung (${reason}). Dang dung tien trinh con lai...\n`);
    shutdown(code && code !== 0 ? code : 1);
  });
}
