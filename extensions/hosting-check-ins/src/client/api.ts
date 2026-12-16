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

export const ownerQuery = (server: string) =>
    queryOptions({
        queryKey: [...queryKey, 'owner', server],
        queryFn: async ({ signal }) =>
            (await http.get<{ data: CheckIn | null }>(ownerPath(server), { signal })).data.data,
        staleTime: 30_000,
        refetchInterval: 60_000,
    });
