import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const panel = resolve(process.env.PANEL_DIR || '.panel');
const output = resolve('artifacts');
const workspaces = JSON.parse(execFileSync('npm', ['query', '.workspace'], { encoding: 'utf8' }));
const requested = process.argv.slice(2);
const selected = workspaces.filter(({ name }) => !requested.length || requested.includes(name));

if (!selected.length || requested.some(name => !selected.some(pkg => pkg.name === name))) {
    console.error('Choose a workspace:', workspaces.map(pkg => pkg.name).join(', '));
    process.exit(1);
}
if (!existsSync(join(panel, 'artisan')) || !existsSync(join(panel, 'vendor/autoload.php'))) {
    console.error('Configure the Panel checkout at .panel or set PANEL_DIR to a Panel installation with Composer dependencies.');
    process.exit(1);
}

mkdirSync(output, { recursive: true });
const staging = mkdtempSync(join(output, '.pack-'));
try {
    for (const { name, version, path } of selected) {
        const manifest = JSON.parse(readFileSync(join(path, 'extension.json'), 'utf8'));
        if (manifest.version !== version) throw new Error(`${name}: package and manifest versions differ`);

        // Use the workspace name for the filename. Panel Optimizations retains its original extension ID.
        const filename = `${name}-${version}.pteroext`;
        const archive = join(staging, filename);
        for (const task of ['typecheck', 'build']) {
            execFileSync('npm', ['run', task, '--workspace', name], { stdio: 'inherit' });
        }
        const artisan = { cwd: panel, stdio: 'inherit' };
        execFileSync('php', ['artisan', 'p:extension:doctor', path], artisan);
        execFileSync('php', ['artisan', 'p:extension:pack', path, '--output', archive], artisan);
        execFileSync('zip', ['-qj', archive, 'LICENSE'], { stdio: 'inherit' });
        renameSync(archive, join(output, filename));
        console.log(`Created artifacts/${filename}`);
    }
} finally {
    rmSync(staging, { recursive: true, force: true });
}
