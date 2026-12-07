import {spawnSync} from 'node:child_process';

let cachedDefault;

function isPython3(cmd, prefixArgs = []) {
  const probe = spawnSync(cmd, [...prefixArgs, '--version'], {encoding: 'utf8', timeout: 5000});
  if (probe.error || probe.status !== 0) return false;
  return /^Python 3\./.test(`${probe.stdout || ''}${probe.stderr || ''}`.trim());
}

/**
 * Resolve a working Python 3 executable and any leading launcher flags (e.g. `py -3`).
 */
export function resolvePython({explicit} = {}) {
  const configured = explicit || process.env.B6_PYTHON;
  if (configured) return {cmd: configured, prefixArgs: []};
  if (cachedDefault) return cachedDefault;
  const candidates = process.platform === 'win32'
    ? [{cmd: 'python', prefixArgs: []}, {cmd: 'python3', prefixArgs: []}, {cmd: 'py', prefixArgs: ['-3']}]
    : [{cmd: 'python3', prefixArgs: []}, {cmd: 'python', prefixArgs: []}];
  for (const candidate of candidates) {
    if (isPython3(candidate.cmd, candidate.prefixArgs)) {
      cachedDefault = candidate;
      return candidate;
    }
  }
  return {cmd: process.platform === 'win32' ? 'python' : 'python3', prefixArgs: []};
}

/**
 * Run Python 3 synchronously with cross-platform executable resolution.
 */
export function spawnPython(args, options = {}, {explicit} = {}) {
  const {cmd, prefixArgs} = resolvePython({explicit});
  return spawnSync(cmd, [...prefixArgs, ...args], options);
}
