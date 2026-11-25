-- Conta para todo mundo (RF-09, RN-05): perfil de quem usa o Logo Ali,
-- contrate ou anuncie. O catálogo e os contatos passam a exigir um perfil
-- com os termos aceitos.
create table public.perfis (
  usuario_id uuid primary key references auth.users(id) on delete cascade,
  nome text not null check (char_length(nome) between 2 and 60),
  cidade text not null check (char_length(cidade) between 2 and 60),
  bairro text not null check (char_length(bairro) between 2 and 60),
  -- Nulo enquanto a pessoa não aceitou os termos de uso e a política de privacidade.
  aceite_termos_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- Igual às outras tabelas: RLS ligada e sem policies. Só a API (service_role) acessa.
alter table public.perfis enable row level security;
grant select, insert, update, delete on public.perfis to service_role;

-- Quem já anunciava ganha um perfil com os dados do anúncio. Os termos novos
-- ainda não foram aceitos (aceite_termos_em fica nulo): o site pede o aceite
-- no próximo acesso, antes de liberar o catálogo.
insert into public.perfis (usuario_id, nome, cidade, bairro)
select
  usuario_id,
  case
    when char_length(split_part(nome_completo, ' ', 1)) >= 2 then split_part(nome_completo, ' ', 1)
    else left(nome_completo, 60)
  end,
  cidade,
  bairro_base
from public.prestadores
on conflict (usuario_id) do nothing;
