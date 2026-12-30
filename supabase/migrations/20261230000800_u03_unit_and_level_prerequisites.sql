-- T-41: Prerrequisitos entre unidades para U03 (public.unit_prerequisites: U03 <- U02-ASSESS)
-- y actualización de public.level_prerequisites a la última evaluación publicada del nivel anterior
-- (A1-U03-ASSESS para A2 y A2-U03-ASSESS para B1).
-- Depende de T-17 (unit_assessments), T-27 (level_prerequisites y submit_level_placement_assessment),
-- T-36 (public.unit_prerequisites y private.is_unit_unlocked) y las semillas U03 de T-41
-- (20261230000500..20261230000700).
-- Sin cambios DDL, RLS ni funciones: las políticas y helpers de T-27 y T-36 leen dinámicamente
-- public.unit_prerequisites y public.level_prerequisites.
-- Idempotencia: 100 % idempotente (INSERT ... ON CONFLICT DO NOTHING y UPDATE acotado).
--
-- Plan de vuelta atrás (rollback seguro sin afectar intentos ni progreso históricos):
--   1. Restaurar public.level_prerequisites hacia las evaluaciones de U02:
--      update public.level_prerequisites
--      set required_assessment_id = 'A1-U02-ASSESS'
--      where level_id = 'A2'
--        and prerequisite_level_id = 'A1'
--        and required_assessment_id = 'A1-U03-ASSESS';
--      update public.level_prerequisites
--      set required_assessment_id = 'A2-U02-ASSESS'
--      where level_id = 'B1'
--        and prerequisite_level_id = 'A2'
--        and required_assessment_id = 'A2-U03-ASSESS';
--   2. Eliminar únicamente los 3 enlaces de prerrequisito de U03 en public.unit_prerequisites:
--      delete from public.unit_prerequisites
--      where (unit_id, prerequisite_unit_id) in (
--        ('A1-U03', 'A1-U02'),
--        ('A2-U03', 'A2-U02'),
--        ('B1-U03', 'B1-U02')
--      );
--   3. Los registros históricos en public.assessment_attempts y public.lesson_progress
--      permanecen íntegros y no requieren borrado ni mutación.

-- 1. Semilla idempotente de progresión entre unidades: U03 <- U02-ASSESS
insert into public.unit_prerequisites (
  unit_id,
  prerequisite_unit_id,
  required_assessment_id
)
values
  ('A1-U03', 'A1-U02', 'A1-U02-ASSESS'),
  ('A2-U03', 'A2-U02', 'A2-U02-ASSESS'),
  ('B1-U03', 'B1-U02', 'B1-U02-ASSESS')
on conflict (unit_id, prerequisite_unit_id) do nothing;

-- 2. Actualizar idempotentemente public.level_prerequisites hacia las evaluaciones U03
update public.level_prerequisites
set required_assessment_id = 'A1-U03-ASSESS'
where level_id = 'A2'
  and prerequisite_level_id = 'A1'
  and required_assessment_id = 'A1-U02-ASSESS';

update public.level_prerequisites
set required_assessment_id = 'A2-U03-ASSESS'
where level_id = 'B1'
  and prerequisite_level_id = 'A2'
  and required_assessment_id = 'A2-U02-ASSESS';
