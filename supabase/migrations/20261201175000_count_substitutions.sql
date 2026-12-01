DO $$
DECLARE
    row_count BIGINT;
BEGIN
    SELECT COUNT(*) INTO row_count FROM public.substitutions;
    RAISE NOTICE 'SUBSTITUTION_TOTAL_COUNT %', row_count;

    SELECT COUNT(*) INTO row_count
    FROM public.substitutions
    WHERE organization_id = 'f1bd501e-e4ee-4e9f-a657-cbd6ccee41c7';
    RAISE NOTICE 'SUBSTITUTION_ORG_COUNT %', row_count;
END $$;
