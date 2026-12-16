export const queryKey = ['moonrise-resource-requests'] as const;
export const adminPath = '/api/admin/extensions/moonrise-resource-requests';
export const ownerPath = (server: string) => `/api/client/servers/${server}/extensions/moonrise-resource-requests`;

export const resources = {
    memory: 'RAM (MiB)',
    disk: 'Disk (MiB)',
    ports: 'Port allocation limit',
} as const;

export type Resource = keyof typeof resources;
export type Decision = 'approved' | 'declined';

export interface ResourceRequest extends Record<Resource, number | null> {
    id: number;
    reason: string;
    status: Decision | 'pending';
    review_note: string | null;
    submitted_at: string;
}

export const statuses: Record<ResourceRequest['status'], string> = {
    pending: 'Pending',
    approved: 'Approved',
    declined: 'Declined',
};
