import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdirSync, rmSync } from 'node:fs';

// A new folder for one check. Only root can write to it; Lean runs as nobody and reads it.
export function createJob() {
  const jobDir = `/run/lean-jobs/${randomBytes(8).toString('hex')}`;
  mkdirSync(jobDir, { mode: 0o755 });
  return jobDir;
}

// The nsjail command line for one check. Lean runs as nobody, with no capabilities and no
// network, sees only the toolchain, this profile and its own job folder (all read-only), and can
// write only to a small /tmp. The paths inside are the same as outside, because the header
// snapshot names absolute paths.
export function args({ jobDir, limitSeconds, leanPath, leanArgs }) {
  const profileDir = `/srv/profiles/${process.env.PROFILE}`;
  return [
    '--mode', 'o', '--really_quiet',
    '--disable_clone_newuser',            // started as root, so no user namespace is needed
    '--user', '65534', '--group', '65534',
    '--hostname', 'lean', '--cwd', '/work',
    '--time_limit', String(limitSeconds),
    '--rlimit_as', 'inf',                  // Lean maps about 10 GB of address space with Mathlib
    '--rlimit_cpu', String(limitSeconds * 4),
    '--rlimit_fsize', '16',                // megabytes
    '--rlimit_nofile', '256',
    '--rlimit_nproc', '512',
    '--rlimit_core', '0',
    '-R', '/usr', '-s', '/usr/lib:/lib', '-s', '/usr/lib64:/lib64', '-s', '/usr/bin:/bin',
    '-R', '/opt/lean',
    '-R', profileDir,
    '-R', `${jobDir}:/work`,
    '-T', '/tmp',
    '-R', '/dev/null', '-R', '/dev/urandom',
    '--env', 'PATH=/opt/lean/bin:/usr/bin', '--env', 'HOME=/tmp', '--env', 'LANG=C.UTF-8',
    ...(leanPath ? ['--env', `LEAN_PATH=${leanPath}`] : []),
    '--', '/opt/lean/bin/lean', ...leanArgs,
  ];
}

// Whether a jail can be set up here at all. It needs root's capabilities, which an ordinary
// Docker container, as under `wrangler dev`, does not have.
export function works() {
  const jobDir = createJob();
  try {
    const result = spawnSync('/usr/local/bin/nsjail', args({ jobDir, limitSeconds: 10, leanPath: '', leanArgs: ['--version'] }), { encoding: 'utf8', timeout: 15000 });
    if (result.status !== 0) console.error(`nsjail ended with ${result.status ?? result.signal ?? result.error?.message}: ${(result.stderr ?? '').trim()}`);
    return result.status === 0;
  } finally {
    rmSync(jobDir, { recursive: true, force: true });
  }
}
