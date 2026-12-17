import { useEffect, useRef, useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { Avatar, NamedIcon, PanelLink, SpinnerOverlay, cn, usePanelLocation } from '@pterodactyl/sdk';
import { Main, Navigation, NavigationLink, Slot, View, type AppArea, type ViewProps } from '@pterodactyl/sdk/theme';
import { Appearance, Brand, Documentation } from './Brand';

function NavigationSlot({ area, position }: { area: AppArea; position: 'before' | 'after' }) {
    switch (area.kind) {
        case 'server': return <Slot name={`server.navigation.${position}`} data={area.server} />;
        case 'account': return <Slot name={`account.navigation.${position}`} />;
        case 'admin': return <Slot name={`panel.navigation.${position}`} />;
        default: return null;
    }
}

function AreaMenu({ area }: { area: AppArea }) {
    const menu = useRef<HTMLElement>(null);
    const { pathname } = usePanelLocation();
    useEffect(() => {
        const nav = menu.current;
        const active = nav?.querySelector<HTMLElement>('[data-status="active"]');
        if (nav && active && nav.scrollHeight > nav.clientHeight) {
            const offset = active.getBoundingClientRect().top - nav.getBoundingClientRect().top;
            if (offset < (nav.firstElementChild?.clientHeight ?? 0) || offset + active.offsetHeight > nav.clientHeight) {
                nav.scrollTop += offset - nav.clientHeight / 2;
            }
        }
    }, [pathname, area.kind]);
    if (area.kind === 'dashboard') return null;
    const label = area.kind === 'server' ? area.name : area.kind === 'account' ? 'Account' : 'Administration';
    const items = area.kind === 'server' && area.adminLink ? [...area.nav.items, area.adminLink] : area.nav.items;

    return (
        <nav ref={menu} className="mr-menu mr-area" aria-label={label}>
            <div className="mr-area-title">
                {area.kind === 'server' && <span className="mr-dot" data-power={area.state} title={area.state ?? 'Unknown'} />}
                <strong>{label}</strong>
            </div>
            <NavigationSlot area={area} position="before" />
            <Navigation items={items}>
                {(item, { badge }) => (
                    <NavigationLink item={item} className="mr-link">
                        {item.icon && <NamedIcon name={item.icon} size={17} aria-hidden />}
                        <span>{item.label}</span>
                        {badge}
                    </NavigationLink>
                )}
            </Navigation>
            <NavigationSlot area={area} position="after" />
        </nav>
    );
}

export default function Panel({ model, children, className }: ViewProps<'layout.app'>) {
    const { brand, user } = model;
    const account = model.links.find(link => link.id === 'account');
    const [expanded, setExpanded] = useState(false);
    const toggle = useRef<HTMLButtonElement>(null);
    const { pathname } = usePanelLocation();
    useEffect(() => setExpanded(false), [pathname]);

    return (
        <div className={cn('mr-panel', className)}>
            <SpinnerOverlay visible={model.signingOut} fixed />
            <aside className="mr-rail" onKeyDown={(event) => {
                if (expanded && event.key === 'Escape' && !event.defaultPrevented) {
                    setExpanded(false);
                    toggle.current?.focus();
                }
            }}>
                <div className="mr-header">
                    <PanelLink destination={{ to: '/' }} onClick={() => setExpanded(false)}>
                        <Brand brand={brand} />
                    </PanelLink>
                    <button className="mr-icon mr-toggle" type="button" ref={toggle}
                        aria-controls="mr-navigation" aria-expanded={expanded} aria-label="Menu"
                        onClick={() => setExpanded(!expanded)}>
                        {expanded ? <X size={21} /> : <Menu size={21} />}
                    </button>
                </div>
                <div id="mr-navigation" className="mr-navigation" data-open={expanded}>
                    <View name="app.search" className="mr-search" />
                    <nav className="mr-menu" aria-label="Main">
                        <Slot name="nav.items.before" />
                        {model.links.filter(link => link.id !== 'account').map(link => (
                            <PanelLink key={link.id} destination={link.destination} exact={link.exact} className="mr-link">
                                <NamedIcon name={link.icon} size={17} aria-hidden /> {link.label}
                            </PanelLink>
                        ))}
                        <Slot name="nav.items.after" />
                    </nav>
                    <AreaMenu area={model.area} />
                    <div className="mr-utilities">
                        <Documentation />
                        <div className="mr-profile">
                            <PanelLink className="mr-account" destination={account?.destination ?? { to: '/account' }}
                                title={account?.label} aria-label={`${user.username} — ${account?.label ?? 'Account Settings'}`}
                                onClick={() => setExpanded(false)}>
                                <Avatar name={user.uuid} image={user.avatar} size={27} />
                                <strong>{user.username}</strong>
                            </PanelLink>
                            <button type="button" className="mr-icon" aria-label="Sign out" title="Sign out"
                                onClick={model.signOut} disabled={model.signingOut}>
                                <LogOut size={17} aria-hidden />
                            </button>
                        </div>
                        <Appearance />
                    </div>
                </div>
            </aside>
            <Main className="mr-content">{children}</Main>
        </div>
    );
}
