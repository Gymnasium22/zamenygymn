import { supabase } from '../supabase';
import { UserProfile, UserRole, Permission, PageId } from '../../types';
import { getRoleDefaults } from '../users';

const PROFILE_TIMEOUT_MS = 15000;
const PROFILE_RETRY_DELAYS_MS = [2000, 5000, 10000];

export const supabaseUsersService = {
    subscribe: (uid: string, onNext: (profile: UserProfile | null) => void, onError?: (error: Error) => void) => {
        let disposed = false;
        let retryTimer: ReturnType<typeof setTimeout> | null = null;
        let retryAttempt = 0;
        const channelName = `profiles_changes_${uid}_${Date.now()}`;
        const channel = supabase
            .channel(channelName)
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'profiles', filter: `id=eq.${uid}` },
                (payload) => {
                    if (retryTimer) clearTimeout(retryTimer);
                    retryTimer = null;
                    retryAttempt = 0;
                    const data = payload.new as Record<string, unknown>;
                    if (!data) {
                        onNext(null);
                        return;
                    }
                    onNext(mapProfile(data));
                }
            )
            .subscribe();

        const loadProfile = async () => {
            try {
                const profile = await supabaseUsersService.getById(uid);
                if (disposed) return;
                retryAttempt = 0;
                onNext(profile);
            } catch (error) {
                if (disposed) return;
                onError?.(error as Error);
                const delay = PROFILE_RETRY_DELAYS_MS[Math.min(retryAttempt, PROFILE_RETRY_DELAYS_MS.length - 1)];
                retryAttempt++;
                retryTimer = setTimeout(() => {
                    retryTimer = null;
                    void loadProfile();
                }, delay);
            }
        };
        void loadProfile();

        return () => {
            disposed = true;
            if (retryTimer) clearTimeout(retryTimer);
            supabase.removeChannel(channel);
        };
    },

    getAll: async (organizationId?: string | null): Promise<UserProfile[]> => {
        let query = supabase.from('profiles').select('*').order('display_name');
        if (organizationId) query = query.eq('organization_id', organizationId);
        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(mapProfile);
    },

    getById: async (uid: string): Promise<UserProfile | null> => {
        let timeout: ReturnType<typeof setTimeout>;
        const timeoutPromise = new Promise<never>((_, reject) => {
            timeout = setTimeout(() => reject(new Error('Превышено время ожидания загрузки профиля')), PROFILE_TIMEOUT_MS);
        });
        try {
            const { data, error } = await Promise.race([supabase.from('profiles').select('*').eq('id', uid).single(), timeoutPromise]);
            if (error) {
                if (error.code === 'PGRST116') return null;
                throw error;
            }
            return data ? mapProfile(data) : null;
        } finally {
            clearTimeout(timeout!);
        }
    },

    create: async (params: {
        email: string;
        password: string;
        displayName: string;
        firstName?: string;
        role: UserRole;
        permissions?: Permission[];
        allowedPages?: PageId[];
        teacherId?: string | null;
        organizationId?: string | null;
        createdBy?: string;
    }): Promise<UserProfile> => {
        const { data: rpcData, error: rpcError } = await supabase.rpc('create_auth_user', {
            p_email: params.email,
            p_password: params.password
        });
        if (rpcError || !rpcData) throw rpcError || new Error('Failed to create user');

        const newUserId = rpcData as string;
        const defaults = getRoleDefaults(params.role);
        const profile = {
            id: newUserId,
            email: params.email,
            display_name: params.displayName,
            first_name: params.firstName || '',
            role: params.role,
            is_active: true,
            permissions: params.permissions ?? defaults.defaultPermissions,
            allowed_pages: params.allowedPages ?? defaults.defaultPages,
            teacher_id: params.teacherId || null,
            organization_id: params.organizationId || null
        };

        const { error } = await supabase.from('profiles').insert(profile);
        if (error) throw error;

        return {
            id: newUserId,
            email: params.email,
            displayName: params.displayName,
            firstName: params.firstName || '',
            role: params.role,
            isActive: true,
            permissions: params.permissions ?? defaults.defaultPermissions,
            allowedPages: params.allowedPages ?? defaults.defaultPages,
            teacherId: params.teacherId,
            organizationId: params.organizationId
        };
    },

    update: async (
        uid: string,
        changes: Partial<Omit<UserProfile, 'id' | 'email'>> & { password?: string; firstName?: string; teacherId?: string | null; organizationId?: string | null }
    ): Promise<void> => {
        const updates: Record<string, unknown> = {};
        if (changes.displayName !== undefined) updates.display_name = changes.displayName;
        if (changes.firstName !== undefined) updates.first_name = changes.firstName;
        if (changes.role !== undefined) updates.role = changes.role;
        if (changes.isActive !== undefined) updates.is_active = changes.isActive;
        if (changes.permissions !== undefined) updates.permissions = changes.permissions;
        if (changes.allowedPages !== undefined) updates.allowed_pages = changes.allowedPages;
        if (changes.teacherId !== undefined) updates.teacher_id = changes.teacherId || null;
        if (changes.organizationId !== undefined) updates.organization_id = changes.organizationId || null;
        updates.updated_at = new Date().toISOString();

        const { error } = await supabase.from('profiles').update(updates).eq('id', uid);
        if (error) throw error;

        if (changes.password) {
            const { error: pwdError } = await supabase.rpc('update_auth_password', {
                p_user_id: uid,
                p_password: changes.password
            });
            if (pwdError) throw pwdError;
        }
    },

    delete: async (uid: string): Promise<void> => {
        const { error } = await supabase.from('profiles').delete().eq('id', uid);
        if (error) throw error;

        const { error: authError } = await supabase.rpc('delete_auth_user', {
            p_user_id: uid
        });
        if (authError) throw authError;
    },

    setActive: async (uid: string, isActive: boolean): Promise<void> => {
        const { error } = await supabase.from('profiles').update({ is_active: isActive, updated_at: new Date().toISOString() }).eq('id', uid);
        if (error) throw error;
    },

    updateLastLogin: async (_uid?: string): Promise<void> => {
        // В схеме profiles нет last_login_at — не дергаем API (иначе 400).
        // При появлении колонки можно вернуть update.
        return;
    },

    /** Remembers dismissed app announcement (best-effort; localStorage is primary). */
    dismissAppAnnouncement: async (uid: string, publishedAt: string): Promise<void> => {
        try {
            await supabase
                .from('profiles')
                .update({ dismissed_app_announcement_at: publishedAt, updated_at: new Date().toISOString() })
                .eq('id', uid);
        } catch {
            // Column may not exist — AnnouncementModal also writes localStorage
        }
    }
};

function coerceStringArray(raw: unknown): string[] {
    if (Array.isArray(raw)) {
        return raw.filter((v): v is string => typeof v === 'string' && v.length > 0);
    }
    if (typeof raw === 'string' && raw.trim()) {
        try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                return parsed.filter((v): v is string => typeof v === 'string' && v.length > 0);
            }
        } catch {
            return raw
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
        }
    }
    return [];
}

function mapProfile(data: Record<string, unknown>): UserProfile {
    const role = (String(data.role || 'teacher').trim().toLowerCase() || 'teacher') as UserRole;
    const defaults = getRoleDefaults(role);
    // null/undefined → дефолты роли; явный [] или список → как в БД (не подменять обратно дефолтами)
    const permissionsRaw = data.permissions;
    const pagesRaw = data.allowed_pages;
    const permissions =
        permissionsRaw == null
            ? defaults.defaultPermissions
            : (coerceStringArray(permissionsRaw) as Permission[]);
    const allowedPages =
        pagesRaw == null
            ? [...(defaults.defaultPages || [])]
            : (coerceStringArray(pagesRaw) as PageId[]);

    return {
        id: data.id as string,
        email: data.email as string,
        displayName: data.display_name as string,
        firstName: (data.first_name as string) || '',
        role,
        isActive: (data.is_active as boolean) !== false,
        permissions,
        allowedPages,
        teacherId: (data.teacher_id as string | null | undefined) || undefined,
        organizationId: (data.organization_id as string | null | undefined) || undefined,
        createdAt: data.created_at as string,
        createdBy: undefined,
        lastLoginAt: undefined
    };
}
