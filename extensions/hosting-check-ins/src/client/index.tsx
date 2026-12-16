import { definePterodactylExtension } from '@pterodactyl/sdk';
import Prompt from './Prompt';
import './styles.css';

export default definePterodactylExtension({
    setup({ screens, slots }) {
        slots.register('server.console.before', ({ data }) =>
            data.attributes.server_owner ? <Prompt identifier={data.attributes.identifier} /> : null
        );
        screens.register('admin', () => import('./AdminScreen'));
        screens.register('owner', () => import('./OwnerScreen'), {
            visible: ({ server }) => server?.attributes.server_owner === true,
        });
    },
});
