-- RF-49: Vida social incluye el ocio (18 dic. 2026). Tres cambios en su
-- inspiración, elegidos por el autor; cada nuevo ocupa el puesto del que sale
-- (misma fecha, mismo orden en la página). Solo se borran esos tres: lo que se
-- haya cambiado desde /admin (ADM-04) se queda.
--   - Vídeo es: sale Karla Wheelock (ya está en Aventura), entra Juan Sobrino sobre leer.
--   - Vídeo en: sale «drama at work» (el trabajo tiene ya su categoría), entra Catherine Price (TED) sobre divertirse.
--   - Podcast es: sale Margarita Tarragona, entra Hannah Anda sobre los hobbies.
--
-- Repetible.

delete from public.inspiration_videos
where category_key = 'vidaSocial'
  and (locale, youtube_id) in (('es', 'gaCb91AnP0k'), ('en', 'DYpmewVFACM'), ('es', 'b5U_9RNBEKQ'));

insert into public.inspiration_videos (category_key, kind, locale, youtube_id, title, minutes, created_at)
values
  ('vidaSocial', 'video', 'es', 'LJqU1hx1YgQ', '«Vivir sin leer te obliga a conformarte con la vida». Juan Sobrino, bibliotecario', null, '2026-12-13 10:00:01+00'),
  ('vidaSocial', 'video', 'en', 'iMBJrvEwv8s', 'Why Having Fun Is the Secret to a Healthier Life. Catherine Price', null, '2026-12-13 10:00:01+00'),
  ('vidaSocial', 'podcast', 'es', 'wjEK6MLOCv4', '¿Por qué hasta tus hobbies empezaron a sentirse como pendientes? Hannah Anda, psicóloga', 18, '2026-12-13 10:00:01+00')
on conflict (category_key, locale, youtube_id) do nothing;
