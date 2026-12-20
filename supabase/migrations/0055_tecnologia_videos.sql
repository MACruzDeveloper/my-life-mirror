-- RF-49: Tecnología, fase 2. Sus vídeos y podcasts, elegidos por el autor (20 dic. 2026).
-- Usar la IA sin dejar de pensar, su futuro y el móvil; y uno simpático: robots bailando
-- ("Do You Love Me?", sin diálogo, en los dos idiomas; del canal de la empresa que los fabrica).
-- Ninguno patrocinado. La página enseña primero el más reciente: con segundos distintos para conservar el orden.
--
-- Repetible.

insert into public.inspiration_videos (category_key, kind, locale, youtube_id, title, minutes, created_at)
values
  ('tecnologia', 'video', 'es', '1Wx2nZsYfLw', 'Cómo usar IA para mejorar tu vida personal y laboral. Santiago Bilinkis', 19, '2026-12-20 10:00:03+00'),
  ('tecnologia', 'video', 'es', 'jji0ycFJQW0', 'Inteligencia artificial: el riesgo del sedentarismo cognitivo. Santiago Bilinkis, TEDx', 6, '2026-12-20 10:00:02+00'),
  ('tecnologia', 'video', 'es', 'J3D9zw4R-Uc', 'Adicción al móvil. Marc Masip, TEDxBarcelona', 15, '2026-12-20 10:00:01+00'),
  ('tecnologia', 'video', 'es', 'fn3KWM1kuAw', 'Robots bailando: «Do You Love Me?»', 3, '2026-12-20 10:00:00+00'),
  ('tecnologia', 'podcast', 'es', 'mm4W5Y-TNH0', 'Inteligencia artificial: cómo entenderla sin miedo. José Ignacio Latorre, físico', 58, '2026-12-20 10:00:02+00'),
  ('tecnologia', 'podcast', 'es', 'dCmdPkkUWzU', 'Cómo usar la IA sin dejar de pensar. Eduardo Vázquez', 56, '2026-12-20 10:00:01+00'),
  ('tecnologia', 'podcast', 'es', 'vSrLiyyz2i8', 'Mitos y verdades del futuro de la inteligencia artificial. Nerea Luis', 68, '2026-12-20 10:00:00+00'),
  ('tecnologia', 'video', 'en', 'reUZRyXxUs4', 'How AI could empower any business. Andrew Ng, TED', 11, '2026-12-20 10:00:03+00'),
  ('tecnologia', 'video', 'en', 'eXdVDhOGqoE', 'AI is dangerous, but not for the reasons you think. Sasha Luccioni, TED', 10, '2026-12-20 10:00:02+00'),
  ('tecnologia', 'video', 'en', 'NUMa0QkPzns', 'It''s not you. Phones are designed to be addicting. Vox', 6, '2026-12-20 10:00:01+00'),
  ('tecnologia', 'video', 'en', 'fn3KWM1kuAw', 'Dancing robots: "Do You Love Me?"', 3, '2026-12-20 10:00:00+00'),
  ('tecnologia', 'podcast', 'en', 'KKNCiRWd_j0', 'What is an AI anyway? Mustafa Suleyman, TED', 22, '2026-12-20 10:00:02+00'),
  ('tecnologia', 'podcast', 'en', 'YQV_TLAER_A', 'How A.I. agents are going to transform our lives. Hard Fork', 51, '2026-12-20 10:00:01+00'),
  ('tecnologia', 'podcast', 'en', 'L8HdlknRkA4', 'The "Godfather of AI" on the risks that worry him most. Geoffrey Hinton, TED', 26, '2026-12-20 10:00:00+00')
on conflict (category_key, locale, youtube_id) do nothing;
