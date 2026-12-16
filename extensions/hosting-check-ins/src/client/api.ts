import { http } from '@pterodactyl/sdk';
import { queryOptions } from '@tanstack/react-query';

export type Response = 'keep' | 'release';

export interface CheckIn {
    id: number;
    due_on: string;
    response: Response | null;
}

export const responses: Record<Response, string> = {
    keep: 'Still needed',
    release: 'Ready to release',
};

export const queryKey = ['moonrise-hosting-check-ins'] as const;
export const adminPath = '/api/admin/extensions/moonrise-hosting-check-ins';

export const ownerPath = (server: string) => `/api/client/servers/${server}/extensions/moonrise-hosting-check-ins`;

async function readCheckIn(path: string, signal: AbortSignal, quiet: boolean): Promise<CheckIn | null> {
    if (!quiet) {
        return (await http.get<{ data: CheckIn | null }>(path, { signal })).data.data;
    }

    const response = await fetch(path, { headers: { Accept: 'application/json' }, signal });
    if (!response.ok) {
        throw new Error('Could not refresh the hosting check-in.');
    }
    const result: { data: CheckIn | null } = await response.json();

    return result.data;
}

export const ownerQuery = (server: string) =>
    queryOptions({
        queryKey: [...queryKey, 'owner', server],
        queryFn: ({ signal, client, queryKey }) => {
            const quiet = client.getQueryData(queryKey) !== undefined
                && document.documentElement.hasAttribute('data-moonrise-quiet-check-in-polling');

            return readCheckIn(ownerPath(server), signal, quiet);
        },
        staleTime: 30_000,
        refetchInterval: 60_000,
    });
