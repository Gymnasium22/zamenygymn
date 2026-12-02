import { afterEach, describe, expect, it, vi } from 'vitest';
import { authAdapter } from '../services/authAdapter';
import { supabase } from '../services/supabase';

type AuthListener = (event: string, session: { user: { id: string; email?: string } } | null) => void;

afterEach(() => {
    vi.restoreAllMocks();
});

describe('authAdapter.onAuthStateChanged', () => {
    it('не сбрасывает новый вход поздним ответом начальной проверки сессии', async () => {
        let resolveInitialCheck!: (value: { data: { user: null }; error: null }) => void;
        const initialCheck = new Promise<{ data: { user: null }; error: null }>((resolve) => {
            resolveInitialCheck = resolve;
        });
        let listener!: AuthListener;
        vi.spyOn(supabase.auth, 'getUser').mockReturnValue(initialCheck as never);
        vi.spyOn(supabase.auth, 'onAuthStateChange').mockImplementation((callback) => {
            listener = callback as AuthListener;
            return { data: { subscription: { unsubscribe: vi.fn() } } } as never;
        });
        const onUser = vi.fn();

        authAdapter.onAuthStateChanged(onUser);
        listener('SIGNED_IN', { user: { id: 'user-1', email: 'admin@example.com' } });
        resolveInitialCheck({ data: { user: null }, error: null });
        await initialCheck;

        expect(onUser).toHaveBeenCalledTimes(1);
        expect(onUser).toHaveBeenCalledWith({ id: 'user-1', email: 'admin@example.com' });
    });

    it('завершает инициализацию при пустой начальной сессии', () => {
        vi.spyOn(supabase.auth, 'getUser').mockReturnValue(new Promise(() => {}) as never);
        vi.spyOn(supabase.auth, 'onAuthStateChange').mockImplementation((callback) => {
            (callback as AuthListener)('INITIAL_SESSION', null);
            return { data: { subscription: { unsubscribe: vi.fn() } } } as never;
        });
        const onUser = vi.fn();

        authAdapter.onAuthStateChanged(onUser);

        expect(onUser).toHaveBeenCalledWith(null);
    });

    it('игнорирует завершение начальной проверки после отписки', async () => {
        let resolveInitialCheck!: (value: { data: { user: { id: string; email: string } }; error: null }) => void;
        const initialCheck = new Promise<{ data: { user: { id: string; email: string } }; error: null }>((resolve) => {
            resolveInitialCheck = resolve;
        });
        const unsubscribe = vi.fn();
        vi.spyOn(supabase.auth, 'getUser').mockReturnValue(initialCheck as never);
        vi.spyOn(supabase.auth, 'onAuthStateChange').mockReturnValue({
            data: { subscription: { unsubscribe } }
        } as never);
        const onUser = vi.fn();

        const dispose = authAdapter.onAuthStateChanged(onUser);
        dispose();
        resolveInitialCheck({ data: { user: { id: 'user-1', email: 'admin@example.com' } }, error: null });
        await initialCheck;

        expect(unsubscribe).toHaveBeenCalledOnce();
        expect(onUser).not.toHaveBeenCalled();
    });
});
