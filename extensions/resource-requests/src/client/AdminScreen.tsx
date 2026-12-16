import { Alert, Button, PageContentBlock, PageHeading, TextArea, http, httpErrorToHuman } from '@pterodactyl/sdk';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import RequestDetails from './RequestDetails';
import { adminPath, queryKey, type Decision, type ResourceRequest } from './api';

interface AdminRequest extends ResourceRequest {
    server_id: number;
    server_name: string;
    owner: string | null;
    owner_id: number;
    owner_changed: number;
    current_memory: number;
    current_disk: number;
    current_ports: number | null;
}

interface Queue {
    data: AdminRequest[];
    last_page: number;
}

export default function AdminScreen() {
    const cache = useQueryClient();
    const [page, setPage] = useState(1);
    const queue = useQuery({
        queryKey: [...queryKey, 'admin', page],
        queryFn: async ({ signal }) => (await http.get<Queue>(adminPath, { params: { page }, signal })).data,
    });
    const review = useMutation({
        mutationFn: ({ id, status, note }: { id: number; status: Decision; note: FormDataEntryValue | null }) =>
            http.patch(`${adminPath}/${id}`, { status, review_note: note }),
        onSuccess: () => cache.invalidateQueries({ queryKey }),
    });

    function decide(event: FormEvent<HTMLFormElement>, id: number) {
        event.preventDefault();
        const data = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
        const status = data.get('status');
        if (status === 'approved' || status === 'declined') {
            review.mutate({ id, status, note: data.get('note') });
        }
    }

    return (
        <PageContentBlock title="Resource Requests">
            <PageHeading title="Resource Requests" description="Review requests from server owners. Apply approved limits separately in the server’s build settings." />
            <div className="mrr-stack">
                {queue.isPending && <p role="status">Loading requests…</p>}
                {queue.error && <Alert type="danger">{httpErrorToHuman(queue.error)}</Alert>}
                {review.error && <Alert type="danger">{httpErrorToHuman(review.error)}</Alert>}
                {queue.data?.data.length === 0 && <p>No resource requests on this page.</p>}
                {queue.data?.data.map((request) => (
                    <article className="mrr-card" key={request.id}>
                        <h2>
                            <a href={`/panel/servers/${request.server_id}`}>{request.server_name}</a>
                            {' · '}{request.owner ?? `Deleted owner (#${request.owner_id})`}
                        </h2>
                        {!!request.owner_changed && <p>The server owner has changed since this request was submitted.</p>}
                        <RequestDetails request={request} current={{
                            memory: request.current_memory,
                            disk: request.current_disk,
                            ports: request.current_ports,
                        }} />
                        {request.status === 'pending' && (
                            <form className="mrr-stack" onSubmit={(event) => decide(event, request.id)}>
                                <label>Staff note (optional)<TextArea name="note" rows={2} maxLength={2000} /></label>
                                <div className="mrr-actions">
                                    <Button type="submit" name="status" value="approved" disabled={review.isPending || !!request.owner_changed}>Approve</Button>
                                    <Button type="submit" name="status" value="declined" isSecondary disabled={review.isPending}>Decline</Button>
                                </div>
                            </form>
                        )}
                    </article>
                ))}
                {queue.data && (page > 1 || queue.data.last_page > 1) && (
                    <div className="mrr-actions">
                        <Button isSecondary disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
                        <span>Page {page} of {queue.data.last_page}</span>
                        <Button isSecondary disabled={page >= queue.data.last_page} onClick={() => setPage(page + 1)}>Next</Button>
                    </div>
                )}
            </div>
        </PageContentBlock>
    );
}
