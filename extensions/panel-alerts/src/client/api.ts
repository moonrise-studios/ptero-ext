import { http } from '@pterodactyl/sdk';

export type Severity = 'info' | 'warning' | 'alert';

export interface AlertInput {
    title: string;
    message: string;
    severity: Severity;
}

export interface ActiveAlert extends AlertInput {
    id: number;
}

export interface PanelAlert extends ActiveAlert {
    enabled: boolean;
}

export const severityLabels = {
    info: 'Info',
    warning: 'Warning',
    alert: 'Alert',
} satisfies Record<Severity, string>;

const extensionId = 'moonrise-panel-alerts';
export const alertsKey = [extensionId] as const;
export const activeAlertsKey = [...alertsKey, 'active'] as const;
export const adminAlertsKey = [...alertsKey, 'admin'] as const;

const adminPath = `/api/admin/extensions/${extensionId}/alerts`;

export async function fetchActiveAlerts(signal: AbortSignal): Promise<ActiveAlert[]> {
    // Background refreshes should not trigger the Panel's HTTP progress bar.
    const response = await fetch(`/extensions/${extensionId}/active`, {
        headers: { Accept: 'application/json' },
        signal,
    });

    if (!response.ok) {
        throw new Error('Could not load active panel alerts.');
    }

    const { data }: { data: ActiveAlert[] } = await response.json();
    return data;
}

export async function fetchAdminAlerts(signal: AbortSignal): Promise<PanelAlert[]> {
    const response = await http.get<{ data: PanelAlert[] }>(adminPath, { signal });
    return response.data.data;
}

export async function saveAlert(input: AlertInput, id?: number): Promise<void> {
    if (id === undefined) {
        await http.post(adminPath, input);
    } else {
        await http.put(`${adminPath}/${id}`, input);
    }
}

export async function setAlertEnabled(id: number, enabled: boolean): Promise<void> {
    await http.patch(`${adminPath}/${id}/enabled`, { enabled });
}
