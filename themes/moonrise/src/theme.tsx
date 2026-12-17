import type { ReactNode } from 'react';
import { Main, defineTheme } from '@pterodactyl/sdk/theme';
import { Auth, Checkpoint, Forgot, Login, Reset } from './views/Auth';
import Panel from './views/Panel';
import Console from './views/Console';
import { Address, Identity, Metrics, ServerCard, ServerList } from './views/Servers';

// The app rail already renders each area's navigation, including extension slots.
function Area({ children }: { children?: ReactNode }) {
    return <Main>{children}</Main>;
}

export default defineTheme({
    ui: {
        PageHeading: { title: 'mr-heading' },
    },
    views: {
        'layout.app': Panel,
        'layout.auth': Auth,
        'layout.account': Area,
        'layout.server': Area,
        'page.server.console': Console,
        'layout.admin': Area,
        'page.auth.login': Login,
        'page.auth.checkpoint': Checkpoint,
        'page.auth.password': Forgot,
        'page.auth.passwordReset': Reset,
        'dashboard.serverList': ServerList,
        'dashboard.serverCard': ServerCard,
        'dashboard.serverCard.identity': Identity,
        'dashboard.serverCard.address': Address,
        'dashboard.serverCard.metrics': Metrics,
    },
});
