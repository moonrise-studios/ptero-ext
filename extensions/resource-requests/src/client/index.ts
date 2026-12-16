import { definePterodactylExtension } from '@pterodactyl/sdk';
import './styles.css';

export default definePterodactylExtension({
    setup({ screens }) {
        screens.register('admin', () => import('./AdminScreen'));
        screens.register('owner', () => import('./OwnerScreen'), {
            visible: ({ server }) => server?.attributes.server_owner === true,
        });
    },
});
