-- RF-49: Familia, fase 2. Sus vídeos y podcasts, elegidos por el autor (18 dic. 2026).
-- Para todas las familias: hijos, padres y mayores, hermanos y la familia en
-- general, sin dar por hecho que hay hijos. Ninguno patrocinado.
-- La página enseña primero el más reciente: con segundos distintos para conservar el orden.
--
-- Repetible.

insert into public.inspiration_videos (category_key, kind, locale, youtube_id, title, minutes, created_at)
values
  ('familia', 'video', 'es', 'U_g0nLbr3Vs', 'Amor y límites para ayudar a tu adolescente. María Velasco, psiquiatra infantojuvenil', 6, '2026-12-18 10:00:02+00'),
  ('familia', 'video', 'es', 'wNWsLQmpNdE', '«Amar es cuidar y el resto son palabras». Álex Rovira, escritor', 6, '2026-12-18 10:00:01+00'),
  ('familia', 'video', 'es', 'ydbkQUcO7aQ', '«Aprendimos a ser padres y madres siendo hijos». Machy Guerrero, psicóloga', 6, '2026-12-18 10:00:00+00'),
  ('familia', 'podcast', 'es', 'NK9rkIrnnIs', 'Familias que hablan, heridas que sanan. Shulamit Graber, psicoterapeuta', 65, '2026-12-18 10:00:02+00'),
  ('familia', 'podcast', 'es', '5MgUrqBdoGQ', '«La vejez no es el bote de la basura». Patricia Kelly, periodista', 58, '2026-12-18 10:00:01+00'),
  ('familia', 'podcast', 'es', '8Vr7ro-d91I', 'Padres imperfectos, familias sensatas. Gregorio Luri, maestro', 76, '2026-12-18 10:00:00+00'),
  ('familia', 'video', 'en', 'PHpPtdk9rco', 'The single most important parenting strategy. Becky Kennedy', 14, '2026-12-18 10:00:02+00'),
  ('familia', 'video', 'en', 'aFBIPO-P7LM', 'The hidden power of siblings. Jeff Kluger', 21, '2026-12-18 10:00:01+00'),
  ('familia', 'video', 'en', '4c2grKhiKEw', 'How to relieve the stress of caring for an aging parent. Amy O''Rourke', 15, '2026-12-18 10:00:00+00'),
  ('familia', 'podcast', 'en', 'vYW28pHNgrU', 'What do we owe our parents? It''s Been a Minute, NPR', 36, '2026-12-18 10:00:02+00'),
  ('familia', 'podcast', 'en', 'H_-iU6AW1c0', 'Michelle Obama talks parenting and partnership. NPR', 34, '2026-12-18 10:00:01+00'),
  ('familia', 'podcast', 'en', 'uuLirPtwEFc', 'Relationship traps for parents and adult children. Gabor and Daniel Maté', 29, '2026-12-18 10:00:00+00')
on conflict (category_key, locale, youtube_id) do nothing;
