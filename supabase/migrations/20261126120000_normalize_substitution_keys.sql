UPDATE public.substitutions
SET sub_type = CASE
    WHEN replacement_teacher_id = 'cancelled' THEN 'cancel'
    WHEN is_merger IS TRUE THEN 'merge'
    WHEN replacement_room_id IS NOT NULL
         AND replacement_teacher_id IS NOT DISTINCT FROM original_teacher_id::text
         AND replacement_class_id IS NULL
        THEN 'room'
    ELSE 'teacher'
END
WHERE sub_type IS NULL;

DELETE FROM public.substitutions AS older
USING public.substitutions AS newer
WHERE older.organization_id = newer.organization_id
  AND older.date = newer.date
  AND older.schedule_item_id = newer.schedule_item_id
  AND older.replacement_teacher_id IS NOT DISTINCT FROM newer.replacement_teacher_id
  AND COALESCE(older.sub_type, '') = COALESCE(newer.sub_type, '')
  AND (
      older.updated_at < newer.updated_at
      OR (older.updated_at = newer.updated_at AND older.id < newer.id)
  );

DROP INDEX IF EXISTS public.substitutions_unique_lesson_date_idx;

CREATE UNIQUE INDEX substitutions_unique_lesson_date_idx
    ON public.substitutions (
        organization_id,
        date,
        schedule_item_id,
        replacement_teacher_id,
        COALESCE(sub_type, '')
    )
    WHERE schedule_item_id IS NOT NULL;
