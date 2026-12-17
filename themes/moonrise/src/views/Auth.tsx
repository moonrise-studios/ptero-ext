import { useId, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button, Form, Input, PanelLink, cn, type FieldModel } from '@pterodactyl/sdk';
import { Main, Slot, type ViewProps } from '@pterodactyl/sdk/theme';
import { Appearance, Brand, Documentation } from './Brand';

export function Auth({ model, children, className }: ViewProps<'layout.auth'>) {
    return (
        <div className={cn('mr-auth', className)}>
            <header><Brand brand={model.brand} /><Appearance /></header>
            <Main className="mr-auth-content">{children}</Main>
            <footer>
                <a href="https://pterodactyl.io/" rel="noopener noreferrer" target="_blank">
                    © 2015–{new Date().getFullYear()} Pterodactyl Software
                </a>
                <Documentation />
            </footer>
        </div>
    );
}

function Field({ field, label }: { field: FieldModel; label: string }) {
    const id = useId();
    return (
        <div className="mr-field">
            <label htmlFor={id}>{label}</label>
            <Input {...field.fieldProps} id={id} $hasError={!!field.error}
                aria-invalid={!!field.error} aria-describedby={field.error ? id + '-error' : undefined} />
            {field.error && <p id={id + '-error'} role="alert">{field.error}</p>}
        </div>
    );
}

type AuthModel = ViewProps<'page.auth.login' | 'page.auth.checkpoint' | 'page.auth.password' | 'page.auth.passwordReset'>['model'];

interface AuthFormProps {
    model: AuthModel;
    title: string;
    action: string;
    hint?: string;
    children: ReactNode;
    className?: string;
}

function AuthForm({ model, title, action, hint, children, className }: AuthFormProps) {
    const Captcha = 'Captcha' in model && model.Captcha;
    return (
        <section className={cn('mr-auth-form', className)}>
            <h1 className="mr-heading">{title}</h1>
            {hint && <p>{hint}</p>}
            <Form form={{ handleSubmit: model.submit }}>
                {children}
                <Button type="submit" disabled={!model.canSubmit} isLoading={model.submitting}>
                    {action} <ArrowRight size={17} aria-hidden />
                </Button>
                {'route' in model && <Slot name="auth.login.form.after" data={model.route} />}
                {Captcha && <Captcha />}
                {'forgotPassword' in model
                    ? <PanelLink destination={model.forgotPassword}>Forgot password?</PanelLink>
                    : <PanelLink destination={model.login}>Back to sign in</PanelLink>}
            </Form>
        </section>
    );
}

export function Login({ model, className }: ViewProps<'page.auth.login'>) {
    return (
        <AuthForm model={model} className={className} title="Sign in" action="Sign in">
            <Field label="Username or email" field={model.fields.username} />
            <Field label="Password" field={model.fields.password} />
        </AuthForm>
    );
}

export function Checkpoint({ model, className }: ViewProps<'page.auth.checkpoint'>) {
    return (
        <AuthForm model={model} className={className} title="Verify your identity" action="Continue"
            hint={model.recovery ? 'Enter a saved recovery code.' : 'Enter the code from your authenticator app.'}>
            <Field label={model.recovery ? 'Recovery code' : 'Authentication code'} field={model.fields.code} />
            <button type="button" onClick={model.toggleRecovery}>
                {model.recovery ? 'Use authenticator app' : 'Use a recovery code'}
            </button>
        </AuthForm>
    );
}

export function Forgot({ model, className }: ViewProps<'page.auth.password'>) {
    return (
        <AuthForm model={model} className={className} title="Forgot password?" action="Send reset link"
            hint="Enter your account email and we’ll send you a password reset link.">
            <Field label="Email" field={model.fields.email} />
        </AuthForm>
    );
}

export function Reset({ model, className }: ViewProps<'page.auth.passwordReset'>) {
    return (
        <AuthForm model={model} className={className} title="Reset password" action="Reset password"
            hint="Use at least eight characters for your new password.">
            <div className="mr-field">
                <label htmlFor="mr-email">Email</label>
                <Input id="mr-email" value={model.email} disabled />
            </div>
            <Field label="New password" field={model.fields.password} />
            <Field label="Confirm new password" field={model.fields.passwordConfirmation} />
        </AuthForm>
    );
}
