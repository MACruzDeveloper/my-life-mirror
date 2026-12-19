-- RF-49: Voluntariado, fase 1. Sus vídeos y podcasts, elegidos por el autor (19 dic. 2026).
-- Por qué ayudar sin pedir nada a cambio, cómo empezar y la gente a la que se ayuda.
-- Ninguno patrocinado. La página enseña primero el más reciente: con segundos distintos para conservar el orden.
--
-- Repetible.

insert into public.inspiration_videos (category_key, kind, locale, youtube_id, title, minutes, created_at)
values
  ('voluntariado', 'video', 'es', 'rmLeVCfeyE8', '«El altruismo nos ayuda a luchar contra el dolor». Boris Cyrulnik, neuropsiquiatra', 7, '2026-12-19 10:00:02+00'),
  ('voluntariado', 'video', 'es', 'gbhGp3eOh2E', 'Voluntariado como forma de vida. Leticia García, TEDxYouth@Madrid', 8, '2026-12-19 10:00:01+00'),
  ('voluntariado', 'video', 'es', 'MSI10_rWPX0', '¿Por qué los jóvenes debemos ser voluntarios? Gustavo Agustín Pérez, TEDxUADE', 11, '2026-12-19 10:00:00+00'),
  ('voluntariado', 'podcast', 'es', '02RMCYk3aZo', 'La amabilidad es una estrategia de supervivencia. Jonathan Benito, neurocientífico', 70, '2026-12-19 10:00:02+00'),
  ('voluntariado', 'podcast', 'es', 'IGNFzGSsajk', 'Eso no se pregunta: personas sin hogar. Telemadrid', 39, '2026-12-19 10:00:01+00'),
  ('voluntariado', 'podcast', 'es', '-ZUuUCkiyS0', 'Altruismo y empatía entre humanos y animales. Frans de Waal, primatólogo', 29, '2026-12-19 10:00:00+00'),
  ('voluntariado', 'video', 'en', 'lUKhMUZnLuw', 'Helping others makes us happier, but it matters how we do it. Elizabeth Dunn', 15, '2026-12-19 10:00:02+00'),
  ('voluntariado', 'video', 'en', 'YdTKcdyIYkA', 'How acts of kindness sparked a global movement. Asha Curran', 13, '2026-12-19 10:00:01+00'),
  ('voluntariado', 'video', 'en', 'Hcrx7uyyaY4', 'The Brixton Soup Kitchen helping the homeless. BBC', 3, '2026-12-19 10:00:00+00'),
  ('voluntariado', 'podcast', 'en', 'b5PHScnstFk', 'The war for kindness. The Happiness Lab', 38, '2026-12-19 10:00:02+00'),
  ('voluntariado', 'podcast', 'en', 'x_1cObNWjmc', 'Why giving money to others makes us happier. The Happiness Lab', 32, '2026-12-19 10:00:01+00'),
  ('voluntariado', 'podcast', 'en', 'ChdCy162c4o', 'What nature teaches us about giving back. Robin Wall Kimmerer', 55, '2026-12-19 10:00:00+00')
on conflict (category_key, locale, youtube_id) do nothing;
