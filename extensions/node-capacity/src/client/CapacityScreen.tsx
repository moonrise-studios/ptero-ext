import { Alert, Button, PageContentBlock, PageHeading, http, httpErrorToHuman } from '@pterodactyl/sdk';
import { useQuery } from '@tanstack/react-query';

interface Resource {
    configured: number;
    limit: number;
    allocated: number;
    unlimited: number;
}

interface NodeCapacity {
    id: number;
    name: string;
    location: string | null;
    maintenance: boolean;
    servers: number;
    ports: number;
    free_ports: number;
    memory: Resource;
    disk: Resource;
}

const formatNumber = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });

function formatSize(mib: number) {
    return mib >= 1024 ? `${formatNumber.format(mib / 1024)} GiB` : `${formatNumber.format(mib)} MiB`;
}

function CapacityCell({ resource, label }: { resource: Resource; label: string }) {
    const { configured, limit, allocated, unlimited } = resource;
    const remaining = limit - allocated;

    return (
        <td>
            <div>{formatSize(allocated)} of {formatSize(limit)} allocated</div>
            {limit > 0 && (
                <meter aria-label={label} min={0} max={limit} value={Math.min(allocated, limit)} />
            )}
            <div className={remaining < 0 ? 'mnc-exceeded' : 'mnc-muted'}>
                {remaining < 0 ? `${formatSize(-remaining)} over limit` : `${formatSize(remaining)} placement headroom`}
                {configured !== limit && ` · ${formatSize(configured)} configured`}
            </div>
            {unlimited > 0 && <div className="mnc-muted">Unlimited on {unlimited} {unlimited === 1 ? 'server' : 'servers'}</div>}
        </td>
    );
}

export default function CapacityScreen() {
    const nodes = useQuery({
        queryKey: ['moonrise-node-capacity', 'nodes'],
        queryFn: async ({ signal }) => {
            const response = await http.get<{ data: NodeCapacity[] }>('/api/admin/extensions/moonrise-node-capacity', {
                signal,
            });

            return response.data.data;
        },
    });

    return (
        <PageContentBlock title="Node Capacity">
            <PageHeading
                title="Node Capacity"
                description="Compare assigned server limits with each node’s placement capacity. Values come from panel configuration."
                actions={
                    <Button isSecondary isLoading={nodes.isFetching} onClick={() => void nodes.refetch()}>
                        Refresh
                    </Button>
                }
            />
            {nodes.isPending && <p role="status">Loading node capacity…</p>}
            {nodes.error && <Alert type="danger">{httpErrorToHuman(nodes.error)}</Alert>}
            {nodes.data?.length === 0 && <p>No nodes configured.</p>}
            {!!nodes.data?.length && (
                <div className="mnc-table-wrap">
                    <table className="mnc-table" aria-label="Capacity by node">
                        <thead>
                            <tr>
                                <th scope="col">Node</th>
                                <th scope="col">Servers</th>
                                <th scope="col">RAM</th>
                                <th scope="col">Disk</th>
                                <th scope="col">Ports</th>
                            </tr>
                        </thead>
                        <tbody>
                            {nodes.data.map((node) => (
                                <tr key={node.id}>
                                    <th scope="row">
                                        <a href={`/panel/nodes/${node.id}`}>{node.name}</a>
                                        {node.location && <div className="mnc-muted">{node.location}</div>}
                                        {node.maintenance && <div className="mnc-exceeded">Maintenance</div>}
                                    </th>
                                    <td>{node.servers}</td>
                                    <CapacityCell resource={node.memory} label={`${node.name} RAM allocation`} />
                                    <CapacityCell resource={node.disk} label={`${node.name} disk allocation`} />
                                    <td>{node.free_ports} of {node.ports} free</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </PageContentBlock>
    );
}
