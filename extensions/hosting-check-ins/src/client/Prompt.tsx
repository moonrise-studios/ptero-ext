import { Alert } from '@pterodactyl/sdk';
import { useQuery } from '@tanstack/react-query';
import { ownerQuery } from './api';

export default function Prompt({ identifier }: { identifier: string }) {
    const { data } = useQuery(ownerQuery(identifier));

    if (!data || data.response) {
        return null;
    }

    return (
        <Alert type="info" title="Hosting check-in">
            <a href={`/server/${identifier}/hosting-check-ins`}>
                Tell Moonrise staff whether you still need this server by {data.due_on}.
            </a>
        </Alert>
    );
}
