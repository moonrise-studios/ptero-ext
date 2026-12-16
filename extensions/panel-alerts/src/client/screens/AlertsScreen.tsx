import { Alert, Button, Input, PageContentBlock, PageHeading, TextArea, httpErrorToHuman } from '@pterodactyl/sdk';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import Banners from '../Banners';
import {
    adminAlertsKey,
    alertsKey,
    fetchAdminAlerts,
    saveAlert,
    setAlertEnabled,
    severityLabels,
    type AlertInput,
    type PanelAlert,
    type Severity,
} from '../api';

const emptyAlert: AlertInput = { title: '', message: '', severity: 'info' };

function AlertEditor({
    alert,
    saving,
    error,
    onSave,
    onCancel,
}: {
    alert: PanelAlert | null;
    saving: boolean;
    error: Error | null;
    onSave: (input: AlertInput) => void;
    onCancel: () => void;
}) {
    const [input, setInput] = useState<AlertInput>(alert ?? emptyAlert);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        onSave({ title: input.title.trim(), message: input.message.trim(), severity: input.severity });
    }

    return (
        <form className="mra-card mra-stack" aria-labelledby="mra-editor-heading" onSubmit={submit}>
            <h2 id="mra-editor-heading">{alert ? 'Edit alert' : 'Create alert'}</h2>
            {error && <Alert type="danger">{httpErrorToHuman(error)}</Alert>}
            <div className="mra-fields">
                <label>
                    Title
                    <Input
                        autoFocus
                        value={input.title}
                        onChange={(event) => setInput({ ...input, title: event.target.value })}
                        required
                        maxLength={120}
                        disabled={saving}
                    />
                </label>
                <label>
                    Severity
                    <select
                        value={input.severity}
                        onChange={(event) => setInput({ ...input, severity: event.target.value as Severity })}
                        disabled={saving}
                    >
                        {Object.entries(severityLabels).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                        ))}
                    </select>
                </label>
            </div>
            <label className="mra-field">
                Message
                <TextArea
                    value={input.message}
                    onChange={(event) => setInput({ ...input, message: event.target.value })}
                    required
                    rows={4}
                    maxLength={2000}
                    disabled={saving}
                />
            </label>
            <div className="mra-actions">
                <Button type="submit" isLoading={saving} disabled={!input.title.trim() || !input.message.trim()}>
                    {alert ? 'Save changes' : 'Save draft'}
                </Button>
                <Button.Text onClick={onCancel} disabled={saving}>Cancel</Button.Text>
            </div>
        </form>
    );
}

export default function AlertsScreen() {
    const queryClient = useQueryClient();
    const [editor, setEditor] = useState<PanelAlert | null | undefined>();
    const [feedback, setFeedback] = useState('');
    const alerts = useQuery({
        queryKey: adminAlertsKey,
        queryFn: ({ signal }) => fetchAdminAlerts(signal),
    });

    const save = useMutation({
        mutationFn: ({ input, id }: { input: AlertInput; id?: number }) => saveAlert(input, id),
        onSuccess: async (_result, { id }) => {
            await queryClient.invalidateQueries({ queryKey: alertsKey });
            setFeedback(id === undefined ? 'Draft saved. Enable it to publish the banner.' : 'Alert updated.');
            setEditor(undefined);
        },
    });

    const toggle = useMutation({
        mutationFn: (alert: PanelAlert) => setAlertEnabled(alert.id, !alert.enabled),
        onSuccess: async (_result, alert) => {
            await queryClient.invalidateQueries({ queryKey: alertsKey });
            setFeedback(alert.enabled ? 'Alert disabled.' : 'Alert published.');
        },
    });

    function openEditor(alert: PanelAlert | null) {
        save.reset();
        toggle.reset();
        setFeedback('');
        setEditor(alert);
    }

    const actionsDisabled = editor !== undefined || toggle.isPending;

    return (
        <PageContentBlock title="Panel Alerts">
            <Banners />
            <PageHeading
                title="Panel Alerts"
                description="Publish banners on the panel and sign-in pages. Enabled alerts are visible to anyone who can reach the panel."
                actions={<Button disabled={actionsDisabled} onClick={() => openEditor(null)}>Create alert</Button>}
            />
            <div className="mra-stack">
                {feedback && <p role="status">{feedback}</p>}
                {toggle.error && <Alert type="danger">{httpErrorToHuman(toggle.error)}</Alert>}
                {editor !== undefined && (
                    <AlertEditor
                        key={editor?.id ?? 'new'}
                        alert={editor}
                        saving={save.isPending}
                        error={save.error}
                        onSave={(input) => save.mutate({ input, id: editor?.id })}
                        onCancel={() => setEditor(undefined)}
                    />
                )}
                {alerts.isPending && <p role="status">Loading alerts…</p>}
                {alerts.isError && (
                    <Alert type="danger" title="Could not load alerts">
                        <Button.Text onClick={() => void alerts.refetch()} disabled={alerts.isFetching}>Retry</Button.Text>
                    </Alert>
                )}
                {alerts.data?.length === 0 && <p className="mra-card">No alerts yet.</p>}
                {alerts.data?.map((alert) => (
                    <article className="mra-card mra-entry" key={alert.id}>
                        <div>
                            <p className="mra-meta">{severityLabels[alert.severity]} · {alert.enabled ? 'Enabled' : 'Disabled'}</p>
                            <h2 className="mra-message">{alert.title}</h2>
                            <p className="mra-message">{alert.message}</p>
                        </div>
                        <div className="mra-actions">
                            <Button
                                isSecondary
                                disabled={actionsDisabled}
                                aria-label={`Edit ${alert.title}`}
                                onClick={() => openEditor(alert)}
                            >
                                Edit
                            </Button>
                            <Button
                                isSecondary={alert.enabled}
                                disabled={actionsDisabled}
                                isLoading={toggle.isPending && toggle.variables.id === alert.id}
                                aria-label={`${alert.enabled ? 'Disable' : 'Enable'} ${alert.title}`}
                                onClick={() => {
                                    setFeedback('');
                                    toggle.mutate(alert);
                                }}
                            >
                                {alert.enabled ? 'Disable' : 'Enable'}
                            </Button>
                        </div>
                    </article>
                ))}
            </div>
        </PageContentBlock>
    );
}
