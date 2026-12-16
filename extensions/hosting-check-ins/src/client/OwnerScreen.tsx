import { Alert, Button, PageContentBlock, PageHeading, http, httpErrorToHuman, useCurrentServerRequired } from '@pterodactyl/sdk';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ownerPath, ownerQuery, queryKey, responses, type Response } from './api';

export default function OwnerScreen() {
    const { identifier } = useCurrentServerRequired().attributes;
    const cache = useQueryClient();
    const checkIn = useQuery(ownerQuery(identifier));
    const active = checkIn.data;
    const reply = useMutation({
        mutationFn: ({ id, response }: { id: number; response: Response }) =>
            http.patch(`${ownerPath(identifier)}/${id}`, { response }),
        onSuccess: () => cache.invalidateQueries({ queryKey }),
    });

    return (
        <PageContentBlock title="Hosting Check-ins">
            <PageHeading title="Hosting Check-ins" description="Let Moonrise staff know whether you still need this hosted container." />
            <div className="mhc-stack">
                {checkIn.isPending && <p role="status">Loading check-in…</p>}
                {checkIn.error && <Alert type="danger">{httpErrorToHuman(checkIn.error)}</Alert>}
                {reply.error && <Alert type="danger">{httpErrorToHuman(reply.error)}</Alert>}
                {active === null && <p>There is no open check-in for this server.</p>}
                {active && (
                    <section className="mhc-card">
                        <h2>Response due {active.due_on}</h2>
                        {active.response ? (
                            <p>Your response: {responses[active.response]}</p>
                        ) : (
                            <div className="mhc-actions">
                                {Object.entries(responses).map(([response, label]) => (
                                    <Button
                                        key={response}
                                        isSecondary={response === 'release'}
                                        disabled={reply.isPending}
                                        onClick={() => reply.mutate({ id: active.id, response: response as Response })}
                                    >
                                        {label}
                                    </Button>
                                ))}
                            </div>
                        )}
                        <p className="mhc-note">Your response goes to staff for review. It does not stop or delete the server.</p>
                    </section>
                )}
            </div>
        </PageContentBlock>
    );
}
