import { afterEach, describe, expect, it, vi } from 'vitest';
import { supabase } from '../services/supabase';
import { supabaseUsersService } from '../services/supabase/users';
import { UserProfile } from '../types';

const profile: UserProfile = {
    id: 'user-1',
    email: 'admin@example.com',
    displayName: 'Admin',
    role: 'admin',
    isActive: true,
    permissions: [],
    allowedPages: [],
    organizationId: 'org-1'
};

const mockChannel = () => {
    const channel = {
        on: vi.fn(),
        subscribe: vi.fn()
    };
    channel.on.mockReturnValue(channel);
    vi.spyOn(supabase, 'channel').mockReturnValue(channel as never);
    vi.spyOn(supabase, 'removeChannel').mockResolvedValue('ok');
};

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

describe('supabaseUsersService.subscribe', () => {
    it('повторяет загрузку профиля после таймаута', async () => {
        vi.useFakeTimers();
        mockChannel();
        vi.spyOn(supabaseUsersService, 'getById')
            .mockRejectedValueOnce(new Error('timeout'))
            .mockResolvedValueOnce(profile);
        const onNext = vi.fn();
        const onError = vi.fn();

        const dispose = supabaseUsersService.subscribe('user-1', onNext, onError);
        await vi.advanceTimersByTimeAsync(0);
        expect(onError).toHaveBeenCalledOnce();
        expect(onNext).not.toHaveBeenCalled();

        await vi.advanceTimersByTimeAsync(2000);
        expect(onNext).toHaveBeenCalledWith(profile);
        expect(supabaseUsersService.getById).toHaveBeenCalledTimes(2);
        dispose();
    });

    it('не повторяет запрос после отписки', async () => {
        vi.useFakeTimers();
        mockChannel();
        vi.spyOn(supabaseUsersService, 'getById').mockRejectedValue(new Error('timeout'));

        const dispose = supabaseUsersService.subscribe('user-1', vi.fn(), vi.fn());
        await vi.advanceTimersByTimeAsync(0);
        dispose();
        await vi.advanceTimersByTimeAsync(20000);

        expect(supabaseUsersService.getById).toHaveBeenCalledTimes(1);
    });
});
