import { Cpu, HardDrive, MemoryStick, type LucideIcon } from 'lucide-react';
import { bytesToString, cn } from '@pterodactyl/sdk';
import { Slot, View, type ServerStatMetric, type ViewProps } from '@pterodactyl/sdk/theme';

export function ServerList({ Default, className }: ViewProps<'dashboard.serverList'>) {
    return <Default className={cn('mr-servers', className)} />;
}

export function ServerCard({ model, server, className }: ViewProps<'dashboard.serverCard'>) {
    return (
        <div className={cn('mr-server', className)}>
            <div className="mr-details">
                <View name="dashboard.serverCard.identity" model={model} server={server} />
                <View name="dashboard.serverCard.address" model={model} server={server} />
            </div>
            <View name="dashboard.serverCard.metrics" model={model} server={server} />
        </div>
    );
}

export function Identity({ model, server, className }: ViewProps<'dashboard.serverCard.identity'>) {
    const { state } = model;
    const status = state.kind === 'ready' ? state.power : state.kind === 'loading' ? 'loading' : state.reason;
    return (
        <div className={className}>
            <div className="mr-server-name">
                <strong>{model.name}</strong>
                <Slot name="dashboard.serverRow.name.after" data={server} />
                <span className="mr-status" data-power={status}>{status.replaceAll('-', ' ')}</span>
            </div>
            {model.description && <p>{model.description}</p>}
        </div>
    );
}

export function Address({ model, className }: ViewProps<'dashboard.serverCard.address'>) {
    return model.address && <code className={className}>{model.address}</code>;
}

function Usage({ label, Icon, metric, format }: {
    label: string; Icon: LucideIcon; metric: ServerStatMetric; format: (value: number) => string;
}) {
    const { value, limit, alarm } = metric;
    return (
        <div className="mr-usage" data-alarm={alarm}>
            <span><Icon size={15} aria-hidden />{label}</span>
            <div><strong>{format(value)}</strong> / {limit ? format(limit) : 'Unlimited'}</div>
            {limit > 0 && (
                <div className="mr-track" aria-hidden>
                    <div style={{ width: Math.min(100, Math.max(0, 100 * value / limit)) + '%' }} />
                </div>
            )}
        </div>
    );
}

export function Metrics({ model: { state }, className }: ViewProps<'dashboard.serverCard.metrics'>) {
    if (state.kind !== 'ready') return null;
    return (
        <div className={cn('mr-metrics', className)}>
            <Usage label="CPU" Icon={Cpu} metric={state.cpu} format={n => Number(n.toFixed(2)) + '%'} />
            <Usage label="Memory" Icon={MemoryStick} metric={state.memory} format={bytesToString} />
            <Usage label="Disk" Icon={HardDrive} metric={state.disk} format={bytesToString} />
        </div>
    );
}
