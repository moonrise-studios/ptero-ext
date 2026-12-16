import { resources, statuses, type Resource, type ResourceRequest } from './api';

export default function RequestDetails({
    request,
    current,
}: {
    request: ResourceRequest;
    current?: Record<Resource, number | null>;
}) {
    return (
        <>
            <p>{statuses[request.status]} · Submitted {request.submitted_at.slice(0, 10)}</p>
            <dl className="mrr-fields">
                {(Object.keys(resources) as Resource[]).map((resource) => request[resource] !== null && (
                    <div key={resource}>
                        <dt>{resources[resource]}</dt>
                        <dd>
                            {current && <>{current[resource] ?? 'Unset'} → </>}
                            {request[resource]}
                        </dd>
                    </div>
                ))}
            </dl>
            <p className="mrr-note">{request.reason}</p>
            {request.review_note && <p className="mrr-note">Staff note: {request.review_note}</p>}
        </>
    );
}
