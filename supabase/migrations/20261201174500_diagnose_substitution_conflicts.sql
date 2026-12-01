DO $$
DECLARE
    diagnostic RECORD;
BEGIN
    FOR diagnostic IN
        SELECT indexname, indexdef
        FROM pg_indexes
        WHERE schemaname = 'public'
          AND tablename = 'substitutions'
    LOOP
        RAISE NOTICE 'SUBSTITUTION_INDEX %: %', diagnostic.indexname, diagnostic.indexdef;
    END LOOP;

    FOR diagnostic IN
        SELECT
            s.id,
            s.organization_id,
            s.date,
            s.schedule_item_id,
            c.name AS class_name,
            si.period,
            s.original_teacher_id,
            s.replacement_teacher_id,
            s.sub_type,
            s.is_merger,
            s.replacement_class_id,
            s.updated_at
        FROM public.substitutions s
        LEFT JOIN public.schedule_items si ON si.id = s.schedule_item_id
        LEFT JOIN public.classes c ON c.id = si.class_id
        WHERE s.date = CURRENT_DATE + 1
        ORDER BY c.name, si.period, s.updated_at
    LOOP
        RAISE NOTICE 'TOMORROW_SUBSTITUTION %', row_to_json(diagnostic);
    END LOOP;
END $$;
