import { Alert, ServerContentBlock, cn } from '@pterodactyl/sdk';
import { Slot, View, type ViewProps } from '@pterodactyl/sdk/theme';

const notices = {
    maintenance: 'The node is under maintenance. Server actions are unavailable.',
    installing: 'Installation is in progress. Most server actions are unavailable.',
    transferring: 'This server is being transferred. Server actions are unavailable.',
};

export default function Console({ model, active, className }: ViewProps<'page.server.console'>) {
    return (
        <ServerContentBlock title={active ? 'Console' : undefined} className={cn('mr-console', className)}>
            {model.notice && <Alert type="warning">{notices[model.notice]}</Alert>}
            <Slot name="server.console.before" data={model.server} />
            <div className="mr-console-header">
                <div>
                    <h1 className="mr-heading">{model.name}</h1>
                    {model.description && <p>{model.description}</p>}
                </div>
                <View name="server.power" />
            </div>
            <div className="mr-console-body">
                <div className="mr-terminal">
                    <View name="server.terminal" />
                </div>
                <View name="server.stats" className="mr-stats" />
            </div>
            <View name="server.graphs" />
            <Slot name="server.console.after" data={model.server} />
            {model.features.map(name => <View name={name} key={name} />)}
        </ServerContentBlock>
    );
}
