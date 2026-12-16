import { Alert, Button, Input, PageContentBlock, PageHeading, http, httpErrorToHuman } from '@pterodactyl/sdk';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { adminPath, queryKey, responses, type CheckIn } from './api';

interface QueueEntry extends CheckIn {
    server_name: string;
    owner: string;
    owner_changed: number;
    access_blocked: boolean;
}

interface Queue {
    data: QueueEntry[];
    servers: { id: number; name: string }[];
    today: string;
}

function status(checkIn: QueueEntry, today: string) {
    if (checkIn.owner_changed) return 'Owner changed';
    if (checkIn.response) return responses[checkIn.response];
    if (checkIn.access_blocked) return 'Server unavailable to owner';
    return checkIn.due_on < today ? 'Overdue' : 'Awaiting response';
}

export default function AdminScreen() {
    const cache = useQueryClient();
    const [server, setServer] = useState('');
    const [days, setDays] = useState('14');
    const queue = useQuery({
        queryKey: [...queryKey, 'admin'],
        queryFn: async ({ signal }) => (await http.get<Queue>(adminPath, { signal })).data,
    });
    const action = useMutation({
        mutationFn: async (id?: number) => {
            if (id === undefined) {
                await http.post(adminPath, { server_id: Number(server), days: Number(days) });
            } else {
                await http.patch(`${adminPath}/${id}/close`, {});
            }
        },
        onSuccess: () => cache.invalidateQueries({ queryKey }),
    });

    function open(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        action.mutate(undefined);
    }

    return (
        <PageContentBlock title="Hosting Check-ins">
            <PageHeading title="Hosting Check-ins" description="Ask a server owner whether they still need their hosted container." />
            <div className="mhc-stack">
                {queue.isPending && <p role="status">Loading check-ins…</p>}
                {queue.error && <Alert type="danger">{httpErrorToHuman(queue.error)}</Alert>}
                {action.error && <Alert type="danger">{httpErrorToHuman(action.error)}</Alert>}
                {queue.data && (
                    <>
                        <form className="mhc-card" onSubmit={open}>
                            <div className="mhc-fields">
                                <label>
                                    Server
                                    <select value={server} onChange={(event) => setServer(event.target.value)} required>
                                        <option value="">Select a server</option>
                                        {queue.data.servers.map(({ id, name }) => <option key={id} value={id}>{name} (#{id})</option>)}
                                    </select>
                                </label>
                                <label>
                                    Days to respond
                                    <Input type="number" min={1} max={90} required value={days} onChange={(event) => setDays(event.target.value)} />
                                </label>
                            </div>
                            <div><Button type="submit" disabled={!server || action.isPending}>Open check-in</Button></div>
                        </form>
                        {queue.data.data.length === 0 && <p>No open check-ins.</p>}
                        {queue.data.data.map((checkIn) => (
                            <article className="mhc-card" key={checkIn.id}>
                                <h2>{checkIn.server_name} · {checkIn.owner}</h2>
                                <p>
                                    {status(checkIn, queue.data.today)} · Due {checkIn.due_on}
                                </p>
                                <div>
                                    <Button isSecondary disabled={action.isPending} onClick={() => action.mutate(checkIn.id)}>
                                        Close check-in
                                    </Button>
                                </div>
                            </article>
                        ))}
                    </>
                )}
            </div>
        </PageContentBlock>
    );
}
