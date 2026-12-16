import { Alert, Button, Input, PageContentBlock, PageHeading, TextArea, http, httpErrorToHuman, useCurrentServerRequired } from '@pterodactyl/sdk';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { FormEvent } from 'react';
import RequestDetails from './RequestDetails';
import { ownerPath, queryKey, resources, type Resource, type ResourceRequest } from './api';

export default function OwnerScreen() {
    const { identifier, limits } = useCurrentServerRequired().attributes;
    const path = ownerPath(identifier);
    const cache = useQueryClient();
    const requests = useQuery({
        queryKey: [...queryKey, 'owner', identifier],
        queryFn: async ({ signal }) =>
            (await http.get<{ data: ResourceRequest[]; port_limit: number | null }>(path, { signal })).data,
    });
    const submit = useMutation({
        mutationFn: (data: FormData) => http.post(path, {
            reason: data.get('reason'),
            memory: data.get('memory') || null,
            disk: data.get('disk') || null,
            ports: data.get('ports') || null,
        }),
        onSuccess: () => cache.invalidateQueries({ queryKey }),
    });

    function requestResources(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        submit.mutate(new FormData(event.currentTarget));
    }

    const pending = requests.data?.data.some((request) => request.status === 'pending');

    return (
        <PageContentBlock title="Resource Requests">
            <PageHeading title="Resource Requests" description="Ask Moonrise staff for a change to this server’s RAM, disk, or port allocation limit." />
            <div className="mrr-stack">
                {requests.isPending && <p role="status">Loading requests…</p>}
                {requests.error && <Alert type="danger">{httpErrorToHuman(requests.error)}</Alert>}
                {submit.error && <Alert type="danger">{httpErrorToHuman(submit.error)}</Alert>}
                {requests.data && !pending && (
                    <form className="mrr-card" onSubmit={requestResources}>
                        <h2>New request</h2>
                        <p>Enter the new total you need. Leave fields blank to keep their current values.</p>
                        <div className="mrr-fields">
                            {(Object.keys(resources) as Resource[]).map((resource) => (
                                <label key={resource}>
                                    {resources[resource]}
                                    <Input
                                        name={resource}
                                        type="number"
                                        min={resource === 'ports' ? 0 : 1}
                                        max={resource === 'ports' ? 65535 : 2147483647}
                                        placeholder={String(resource === 'ports' ? requests.data.port_limit ?? 'Unset' : limits[resource])}
                                    />
                                </label>
                            ))}
                        </div>
                        <label>Reason<TextArea name="reason" rows={3} maxLength={2000} required /></label>
                        <div><Button type="submit" isLoading={submit.isPending}>Submit request</Button></div>
                    </form>
                )}
                {requests.data?.data.map((request) => (
                    <article className="mrr-card" key={request.id}>
                        <RequestDetails request={request} />
                    </article>
                ))}
            </div>
        </PageContentBlock>
    );
}
