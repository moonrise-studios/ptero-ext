import { Alert, type AlertType } from '@pterodactyl/sdk';
import { useQuery } from '@tanstack/react-query';
import { activeAlertsKey, fetchActiveAlerts, severityLabels, type Severity } from './api';

const bannerTypes = {
    info: 'info',
    warning: 'warning',
    alert: 'danger',
} satisfies Record<Severity, AlertType>;

export default function Banners({ className = '' }: { className?: string }) {
    const { data } = useQuery({
        queryKey: activeAlertsKey,
        queryFn: ({ signal }) => fetchActiveAlerts(signal),
        refetchInterval: 60_000,
        staleTime: 15_000,
        retry: false,
    });

    if (!data?.length) {
        return null;
    }

    return (
        <section className={`mra-banners ${className}`} aria-label="Panel alerts">
            {data.map(({ id, severity, title, message }) => (
                <Alert key={id} type={bannerTypes[severity]} title={`${severityLabels[severity]}: ${title}`}>
                    <p className="mra-message">{message}</p>
                </Alert>
            ))}
        </section>
    );
}
