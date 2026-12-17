import { ArrowUpRight, BookOpen, Monitor, Moon, Sun } from 'lucide-react';
import { useTheme, useThemeSettings, type ViewProps } from '@pterodactyl/sdk/theme';

export function Brand({ brand }: ViewProps<'layout.auth'>['model']) {
    return (
        <span className="mr-brand">
            {brand.logoUrl ? <img src={brand.logoUrl} alt="" /> : <span className="mr-mark" aria-hidden />}
            {brand.name}
        </span>
    );
}

export function Documentation() {
    const { docs } = useThemeSettings();
    if (docs === false) return null;
    return (
        <a className="mr-link" href="https://docs.moonrise.gg/docs/moonrise-servers" target="_blank" rel="noopener noreferrer">
            <BookOpen size={17} aria-hidden /> Documentation <ArrowUpRight size={14} aria-hidden />
        </a>
    );
}

const modes = [
    ['light', Sun, 'Light'],
    ['dark', Moon, 'Dark'],
    ['system', Monitor, 'Use system setting'],
] as const;

export function Appearance() {
    const { preference, setScheme, schemes } = useTheme();
    if (schemes.length < 2) return null;
    return (
        <div className="mr-appearance" role="group" aria-label="Appearance">
            {modes.map(([mode, Icon, label]) => (
                <button key={mode} type="button" aria-pressed={preference === mode} title={label}
                    aria-label={label} onClick={() => setScheme(mode)}>
                    <Icon size={16} aria-hidden />
                </button>
            ))}
        </div>
    );
}
