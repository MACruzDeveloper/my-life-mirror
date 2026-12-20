-- RF-49: Espiritualidad, la página completa. Los favoritos pasan a ser de la
-- página en la que se guardan ("Tus sitios y planes favoritos" es un bloque de
-- todas) y se añaden las prácticas (meditar, yoga…), con su propia frecuencia.
-- En una categoría sensible, el servidor solo guarda con ella activa, que es lo
-- que pide el consentimiento (RF-04).
--
-- Trae también los vídeos y podcasts de Espiritualidad.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

-- Lo guardado hasta ahora es todo de Vida social.
alter table public.favorites add column if not exists category_key text not null default 'vidaSocial' check (char_length(category_key) between 1 and 40);
alter table public.favorites alter column category_key drop default;

alter table public.favorites drop constraint if exists favorites_kind_check;
alter table public.favorites add constraint favorites_kind_check check (kind in ('person', 'place', 'plan', 'practice'));

-- La frecuencia, según el tipo; los sitios y los planes no llevan ni frecuencia ni última vez.
alter table public.favorites drop constraint if exists favorites_every_days_check;
alter table public.favorites drop constraint if exists favorites_check;
alter table public.favorites add constraint favorites_check check (
  case kind
    when 'person' then every_days is null or every_days in (7, 14, 30, 90, 180)
    when 'practice' then every_days is null or every_days in (1, 3, 7, 30)
    else every_days is null and last_met_on is null
  end
);

-- La página enseña primero el más reciente: con segundos distintos para conservar el orden.
insert into public.inspiration_videos (category_key, kind, locale, youtube_id, title, minutes, created_at)
values
  ('espiritualidad', 'video', 'es', 'us7cYvIJV0I', 'Si el cerebro es una orquesta, la respiración es su director. Nazareth Castellanos', null, '2026-12-14 10:00:02+00'),
  ('espiritualidad', 'video', 'es', 'XzxcfXIkERY', 'Pensamiento y meditación. ¿Cómo funciona la mente?', null, '2026-12-14 10:00:01+00'),
  ('espiritualidad', 'video', 'es', 'GPNQqAZIlwc', 'No nos falta felicidad, nos sobra sufrimiento. Rinchen Gyaltsen, monje budista', null, '2026-12-14 10:00:00+00'),
  ('espiritualidad', 'video', 'en', 'VoPDKjFHIDU', 'Silence, the Universal Medicine. Pico Iyer', null, '2026-12-14 10:00:02+00'),
  ('espiritualidad', 'video', 'en', 'LDVyOnf0t9M', 'How to Tap into Your Awareness. Yongey Mingyur Rinpoche', null, '2026-12-14 10:00:01+00'),
  ('espiritualidad', 'video', 'en', 'hFcQpNr_KA4', 'Breath: five minutes can change your life. Stacey Schuerman', null, '2026-12-14 10:00:00+00'),
  ('espiritualidad', 'podcast', 'es', 'qA0q86iwWVU', 'Espiritualidad, meditación y camino interior. Pablo d''Ors con María Abajo', 30, '2026-12-14 10:00:02+00'),
  ('espiritualidad', 'podcast', 'es', 'ZBKbJs5MBFE', 'El poder del silencio. Mario Alonso Puig', 49, '2026-12-14 10:00:01+00'),
  ('espiritualidad', 'podcast', 'es', 'OeYZwD13oHk', 'No busques el sentido de la vida, constrúyelo. Farid Dieck', 65, '2026-12-14 10:00:00+00'),
  ('espiritualidad', 'podcast', 'en', 'DUe0oaH7GtQ', 'The Neuroscience of Spirituality. Dr. Lisa Miller', 57, '2026-12-14 10:00:02+00'),
  ('espiritualidad', 'podcast', 'en', 'r89JJdyO12o', 'Basic Goodness and Awe. Tara Brach and Dacher Keltner', 61, '2026-12-14 10:00:01+00'),
  ('espiritualidad', 'podcast', 'en', 'Zr-TASjMJ74', 'The Buddhist Communication Rules That Actually Work. Sharon Salzberg', 74, '2026-12-14 10:00:00+00')
on conflict (category_key, locale, youtube_id) do nothing;
