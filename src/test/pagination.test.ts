import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchAllRows } from '../services/dbSupabase';
import { supabase } from '../services/supabase';

afterEach(() => {
    vi.restoreAllMocks();
});

describe('fetchAllRows', () => {
    it('загружает все страницы, когда в таблице больше 1000 записей', async () => {
        const pages = [
            Array.from({ length: 1000 }, (_, index) => ({ id: `row-${index}` })),
            Array.from({ length: 211 }, (_, index) => ({ id: `row-${index + 1000}` }))
        ];
        const query = {
            eq: vi.fn(),
            order: vi.fn(),
            range: vi.fn((from: number) => Promise.resolve({ data: pages[from / 1000] || [], error: null }))
        };
        query.eq.mockReturnValue(query);
        query.order.mockReturnValue(query);
        const select = vi.fn().mockReturnValue(query);
        vi.spyOn(supabase, 'from').mockReturnValue({ select } as never);

        const rows = await fetchAllRows('substitutions', '*', 'org-1');

        expect(rows).toHaveLength(1211);
        expect(rows[1000].id).toBe('row-1000');
        expect(select).toHaveBeenCalledWith('*');
        expect(query.eq).toHaveBeenCalledWith('organization_id', 'org-1');
        expect(query.order).toHaveBeenCalledWith('id');
        expect(query.range.mock.calls).toEqual([[0, 999], [1000, 1999]]);
    });

    it('останавливается на первой неполной странице', async () => {
        const query = {
            eq: vi.fn(),
            order: vi.fn(),
            range: vi.fn().mockResolvedValue({ data: [{ id: 'only-row' }], error: null })
        };
        query.eq.mockReturnValue(query);
        query.order.mockReturnValue(query);
        vi.spyOn(supabase, 'from').mockReturnValue({ select: vi.fn().mockReturnValue(query) } as never);

        const rows = await fetchAllRows('substitutions', '*', 'org-1');

        expect(rows).toEqual([{ id: 'only-row' }]);
        expect(query.range).toHaveBeenCalledTimes(1);
    });
});
