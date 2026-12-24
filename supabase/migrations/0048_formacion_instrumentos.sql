-- RF-49: Formación, "Aprender a tocar" (18 dic. 2026). Un reto de aprendizaje
-- puede ser también un instrumento: se añade ese tipo a la lista permitida.
-- El catálogo de instrumentos vive en el código (CAT-01); no se guarda nada nuevo.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

alter table public.learning_goals drop constraint if exists learning_goals_kind_check;
alter table public.learning_goals add constraint learning_goals_kind_check
  check (kind in ('language', 'course', 'degree', 'vocational', 'publicExam', 'certificate', 'license', 'book', 'instrument'));
