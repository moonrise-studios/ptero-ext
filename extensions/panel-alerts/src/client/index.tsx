import { definePterodactylExtension, type SlotName } from '@pterodactyl/sdk';
import Banners from './Banners';
import './styles.css';

const authSlots = [
    'auth.login.before',
    'auth.checkpoint.before',
    'auth.password.before',
    'auth.passwordReset.before',
] satisfies SlotName[];

const contentSlots = [
    'dashboard.before',
    'account.overview.before',
    'server.console.before',
    'server.files.before',
    'panel.overview.before',
] satisfies SlotName[];

// These slots sit outside the page's own content container.
const pageSlots = [
    'account.api.before',
    'account.ssh.before',
    'account.activity.before',
    'server.files.editor.before',
    'server.databases.before',
    'server.schedules.before',
    'server.schedules.detail.before',
    'server.users.before',
    'server.users.create.before',
    'server.backups.before',
    'server.network.before',
    'server.startup.before',
    'server.settings.before',
    'server.activity.before',
    'panel.servers.before',
    'panel.servers.create.before',
    'panel.servers.detail.before',
    'panel.users.before',
    'panel.users.create.before',
    'panel.users.detail.before',
    'panel.nodes.before',
    'panel.nodes.create.before',
    'panel.nodes.detail.before',
    'panel.locations.before',
    'panel.locations.detail.before',
    'panel.eggs.before',
    'panel.eggs.create.before',
    'panel.eggs.detail.before',
    'panel.databaseHosts.before',
    'panel.databaseHosts.create.before',
    'panel.databaseHosts.detail.before',
    'panel.mounts.before',
    'panel.mounts.create.before',
    'panel.mounts.detail.before',
    'panel.tags.before',
    'panel.activity.before',
    'panel.settings.before',
    'panel.extensions.before',
    'panel.themes.before',
    'panel.apiKeys.before',
] satisfies SlotName[];

function ContentBanners() {
    return <Banners />;
}

function PageBanners() {
    return <Banners className="mra-page-banners" />;
}

function AuthBanners() {
    return <Banners className="mra-auth-banners" />;
}

export default definePterodactylExtension({
    setup({ slots, screens }) {
        for (const slot of authSlots) {
            slots.register(slot, AuthBanners);
        }
        for (const slot of contentSlots) {
            slots.register(slot, ContentBanners);
        }
        for (const slot of pageSlots) {
            slots.register(slot, PageBanners);
        }

        screens.register('alerts', () => import('./screens/AlertsScreen'));
    },
});
