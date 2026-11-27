import React, { useEffect, useState } from 'react';

// Minimal standalone replacements for the small set of page components the
// store uses. The hosted build wraps pages in its own chrome; on GitHub
// Pages the store renders directly, so these keep the same markup roles.

export function FileCard({ children }: { children: React.ReactNode }) {
    return <div className="ax-filecard">{children}</div>;
}

export function Paragraph({ children }: { children: React.ReactNode }) {
    return <p>{children}</p>;
}

export function Facts({ items }: { items: { label: string; value: string }[] }) {
    return (
        <dl className="ax-facts-list">
            {items.map((f) => (
                <div key={f.label} className="ax-facts-row">
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                </div>
            ))}
        </dl>
    );
}

export function Callout({ title, tone, children }: { title?: string; tone?: string; children: React.ReactNode }) {
    return (
        <aside className={`ax-callout${tone ? ` is-${tone}` : ''}`}>
            {title ? <p className="ax-callout-title">{title}</p> : null}
            <p className="ax-callout-body">{children}</p>
        </aside>
    );
}

export function Closing({ children }: { children: React.ReactNode }) {
    return <p className="ax-closing">{children}</p>;
}

export function useLocalState<T>(key: string, initial: T): [T, (v: T | ((prev: T) => T)) => void, { ready: boolean }] {
    const [value, setValue] = useState<T>(initial);
    const [ready, setReady] = useState(false);
    useEffect(() => {
        try {
            const raw = window.localStorage.getItem(key);
            if (raw != null) setValue(JSON.parse(raw) as T);
        } catch {
            // storage unavailable (private mode, sandboxed iframe): session-only state
        }
        setReady(true);
    }, [key]);
    const set = (v: T | ((prev: T) => T)) => {
        setValue((prev) => {
            const next = typeof v === 'function' ? (v as (p: T) => T)(prev) : v;
            try {
                window.localStorage.setItem(key, JSON.stringify(next));
            } catch {
                // ignore
            }
            return next;
        });
    };
    return [value, set, { ready }];
}
