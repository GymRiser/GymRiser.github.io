-- Esquema del activador de códigos para Supabase (PostgreSQL).
--
-- Se pega entero en el SQL Editor de Supabase y ya está: no hace falta
-- CLI ni Edge Functions. Después se copian la Project URL y la anon
-- key a src/data/activador.ts (ver backend/README.md).
--
-- El control de «una sola vez» lo hace la base de datos: `canjes` tiene
-- clave primaria en `codigo`, así que la segunda inserción falla. La
-- función `canjear` es SECURITY DEFINER para que nadie pueda leer la
-- tabla `codigos` (los códigos sin canjear no salen al cliente).

create table if not exists public.codigos (
  codigo text primary key,
  activo boolean not null default true,
  creado timestamptz not null default now()
);

create table if not exists public.canjes (
  codigo text primary key references public.codigos(codigo),
  fecha  timestamptz not null default now(),
  equipo text
);

alter table public.codigos enable row level security;
alter table public.canjes enable row level security;

-- Nadie lee ni escribe las tablas directamente: todo pasa por la
-- función, que solo devuelve si el código existía y estaba activo.
create or replace function public.canjear(p_codigo text, p_equipo text default null)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.codigos
    where codigo = upper(trim(p_codigo)) and activo
  ) then
    return false;
  end if;
  begin
    insert into public.canjes (codigo, equipo)
    values (upper(trim(p_codigo)), p_equipo);
  exception when unique_violation then
    return false;
  end;
  return true;
end;
$$;

revoke execute on function public.canjear(text, text) from public;
grant execute on function public.canjear(text, text) to anon, authenticated;

-- Para añadir un código (desde el SQL Editor):
--   insert into public.codigos (codigo) values ('PRUEBA-2026')
--   on conflict (codigo) do nothing;
-- Para anularlo:  update public.codigos set activo = false where codigo = '...';
