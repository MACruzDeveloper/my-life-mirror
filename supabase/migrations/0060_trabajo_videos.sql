-- RF-49: Trabajo, fase 2. Sus vídeos y podcasts, elegidos por el autor (20 dic. 2026).
-- Elegir qué estudiar, buscar trabajo, reinventarse, el equilibrio con la vida
-- y cambiar de carrera; de divulgadores, psicólogos y charlas TED. Ninguno
-- marcado como promoción pagada en YouTube.
-- La página enseña primero el más reciente: con segundos distintos para conservar el orden.
--
-- Repetible.

insert into public.inspiration_videos (category_key, kind, locale, youtube_id, title, minutes, created_at)
values
  ('trabajo', 'video', 'es', 'JfSG2QlUR0w', '¿Estudio lo que me gusta o lo que pueda darme un trabajo? Nuccio Ordine, Aprendemos Juntos', 5, '2026-12-20 10:00:02+00'),
  ('trabajo', 'video', 'es', 'fmeNtmRRwQM', '¿Cómo conseguir el trabajo que te mereces? Eva Porto, TEDx', 13, '2026-12-20 10:00:01+00'),
  ('trabajo', 'video', 'es', 'IbMrccvzzI8', 'Reinventarse profesionalmente, ¿es posible a cualquier edad? Mario Alonso Puig', 11, '2026-12-20 10:00:00+00'),
  ('trabajo', 'podcast', 'es', 'Mzf2Gn-_NFo', 'Cambiar de trabajo, cambiar de carrera: cómo reinventarnos. Psi Mammoliti', 32, '2026-12-20 10:00:02+00'),
  ('trabajo', 'podcast', 'es', 'iY_330zxkrU', 'Cambiar de carrera y encontrar mi pasión. Se Regalan Dudas', 17, '2026-12-20 10:00:01+00'),
  ('trabajo', 'podcast', 'es', 'oeGWtyMAbKk', 'La clave de todo es tener un sentido de vida. Emilio Duró, Aprendemos Juntos', 58, '2026-12-20 10:00:00+00'),
  ('trabajo', 'video', 'en', 'jdpIKXLLYYM', 'How to make work-life balance work. Nigel Marsh, TED', 13, '2026-12-20 10:00:02+00'),
  ('trabajo', 'video', 'en', 'MKlx1DLa9EA', 'To find work you love, don''t follow your passion. Benjamin Todd, TEDx', 15, '2026-12-20 10:00:01+00'),
  ('trabajo', 'video', 'en', 'guXxy8LH2QM', 'Looking for a job? Highlight your ability, not your experience. Jason Shen, TED', 7, '2026-12-20 10:00:00+00'),
  ('trabajo', 'podcast', 'en', 'bhHqUaIVZf0', 'How to change your workplace. WorkLife with Adam Grant', 38, '2026-12-20 10:00:02+00'),
  ('trabajo', 'podcast', 'en', 'TGbI8nR9xLM', 'Breaking up with perfectionism. WorkLife with Adam Grant', 42, '2026-12-20 10:00:01+00'),
  ('trabajo', 'podcast', 'en', 'ZZ1GWfsz8Ic', 'Hate your job? Laid off? Reimagine your future. Mel Robbins', 78, '2026-12-20 10:00:00+00')
on conflict (category_key, locale, youtube_id) do nothing;
