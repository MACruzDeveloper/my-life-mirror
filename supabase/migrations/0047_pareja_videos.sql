-- RF-49: Pareja, fase 2. Sus vídeos y podcasts, elegidos por el autor (18 dic. 2026).
-- La tabla no sabe la situación de cada persona: se mezclan temas para quien
-- tiene pareja, para quien no y para después de una ruptura, sin títulos que
-- hagan sentir peor a quien puntúa bajo. Ninguno patrocinado.
-- La página enseña primero el más reciente: con segundos distintos para conservar el orden.
--
-- Repetible.

insert into public.inspiration_videos (category_key, kind, locale, youtube_id, title, minutes, created_at)
values
  ('pareja', 'video', 'es', 'EB1bJoMGebc', '¿Cómo es una relación sana de pareja? Arun Mansukhani, psicólogo', 7, '2026-12-18 10:00:02+00'),
  ('pareja', 'video', 'es', 'H6KA2rkD2QM', '«La pareja empieza cuando el enamoramiento acaba». Arun Mansukhani, psicólogo', 4, '2026-12-18 10:00:01+00'),
  ('pareja', 'video', 'es', 'sMjoO5RDtDY', '¿Cómo superar la ansiedad de una ruptura? Jennifer Florez, psicóloga', 4, '2026-12-18 10:00:00+00'),
  ('pareja', 'podcast', 'es', 'es0Yp86iFBg', '«El problema no es desamor, sino el miedo a la soledad». Silvia Olmedo, psicóloga', 35, '2026-12-18 10:00:02+00'),
  ('pareja', 'podcast', 'es', 'baaJQnlb8vU', 'Cómo mantener vivo el amor. César Velasco, terapeuta de pareja', 67, '2026-12-18 10:00:01+00'),
  ('pareja', 'podcast', 'es', '7QKbuy2gs0U', 'Lo que pasa cuando se acaba una relación. Eva Latapí, psicóloga', 59, '2026-12-18 10:00:00+00'),
  ('pareja', 'video', 'en', 'ON4iy8hq2hM', 'The difference between healthy and unhealthy love. Katie Hood', 12, '2026-12-18 10:00:02+00'),
  ('pareja', 'video', 'en', 'sa0RUmGTCYY', 'The secret to desire in a long-term relationship. Esther Perel', 19, '2026-12-18 10:00:01+00'),
  ('pareja', 'video', 'en', '0ZLLoNYEYfs', 'Stop telling single people to get married. Peter McGraw', 11, '2026-12-18 10:00:00+00'),
  ('pareja', 'podcast', 'en', 'qkTzdt3UIMU', 'What if being single is the happy ending? The New York Times', 49, '2026-12-18 10:00:02+00'),
  ('pareja', 'podcast', 'en', 'ieUulys8gUc', 'I can''t love you the way you want me to. Where Should We Begin? with Esther Perel', 58, '2026-12-18 10:00:01+00'),
  ('pareja', 'podcast', 'en', 'nJ4RtT0T_BA', 'Relationship advice from 50+ years of marriage. The Gottmans on How to Be a Better Human', 16, '2026-12-18 10:00:00+00')
on conflict (category_key, locale, youtube_id) do nothing;
