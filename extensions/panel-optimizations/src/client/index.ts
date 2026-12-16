import { definePterodactylExtension } from '@pterodactyl/sdk';
import './styles.css';

export default definePterodactylExtension({
    setup({ config }) {
        const root = document.documentElement;

        root.toggleAttribute('data-moonrise-disable-page-fade', config.disable_page_fade !== false);
        root.toggleAttribute('data-moonrise-quiet-check-in-polling', config.quiet_check_in_polling !== false);
        root.toggleAttribute('data-moonrise-instant-progress', config.instant_progress === true);
    },
});
