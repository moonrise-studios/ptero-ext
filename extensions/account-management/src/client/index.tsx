import { Alert, Button, Input, definePterodactylExtension, http, httpErrorToHuman, useCurrentUser } from '@pterodactyl/sdk';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import './styles.css';

const path = '/api/client/extensions/moonrise-account-management/profile';

function ProfilePrompt() {
    const { uuid, rootAdmin } = useCurrentUser();
    const cache = useQueryClient();
    const queryKey = ['moonrise-account-management', uuid];
    const profile = useQuery({
        queryKey,
        enabled: !rootAdmin,
        queryFn: async ({ signal }) => (await http.get<{ pending: boolean }>(path, { signal })).data.pending,
        staleTime: 60_000,
        retry: false,
    });
    const save = useMutation({
        mutationFn: (names: { name_first: string; name_last: string }) => http.patch(path, names),
        onSuccess: async () => {
            await cache.cancelQueries({ queryKey });
            cache.setQueryData(queryKey, false);
        },
    });

    if (save.isSuccess) {
        return <Alert type="success">Your name has been saved.</Alert>;
    }
    if (!profile.data || rootAdmin) {
        return null;
    }

    return (
        <form
            className="mam-profile"
            onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                save.mutate({
                    name_first: String(data.get('name_first')).trim(),
                    name_last: String(data.get('name_last')).trim(),
                });
            }}
        >
            <div>
                <h2>Complete your profile</h2>
                <p>Choose the name shown on your account. You can do this later from your account overview.</p>
            </div>
            <div className="mam-fields">
                <label>
                    First name
                    <Input name="name_first" autoComplete="given-name" maxLength={191} required pattern=".*\S.*" />
                </label>
                <label>
                    Last name
                    <Input name="name_last" autoComplete="family-name" maxLength={191} required pattern=".*\S.*" />
                </label>
                <Button type="submit" disabled={save.isPending} isLoading={save.isPending}>Save name</Button>
            </div>
            {save.error && <Alert type="danger">{httpErrorToHuman(save.error)}</Alert>}
        </form>
    );
}

export default definePterodactylExtension({
    setup({ config, slots }) {
        if (config.prompt === true) {
            slots.register('dashboard.before', ProfilePrompt);
            slots.register('account.overview.before', ProfilePrompt);
        }
    },
});
