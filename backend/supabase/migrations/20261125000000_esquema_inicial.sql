create table public.categorias (
  id text primary key, nome text not null, icone text not null,
  descricao text not null default '', ordem int not null
);
create table public.bairros (nome text primary key);
create table public.prestadores (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null unique references auth.users(id) on delete cascade,
  email text,                                   -- e-mail de login; privado
  mostrar_email boolean not null default false, -- expor e-mail no anúncio (RF-03)
  nome_completo text not null check (char_length(nome_completo) between 3 and 80),
  nome_comercial text not null default '' check (char_length(nome_comercial) <= 60),
  cidade text not null check (char_length(cidade) between 2 and 60),
  bairro_base text not null check (char_length(bairro_base) between 2 and 60),
  whatsapp text not null unique check (whatsapp ~ '^[1-9]{2}9[0-9]{8}$'),
  aceite_lgpd_em timestamptz not null default now(),
  criado_em timestamptz not null default now()
);
create table public.servicos (
  id uuid primary key default gen_random_uuid(),
  prestador_id uuid not null references public.prestadores(id) on delete cascade,
  categoria_id text not null references public.categorias(id),
  titulo text not null check (char_length(titulo) between 2 and 70),
  descricao text not null check (char_length(descricao) between 20 and 400),
  regiao_atendimento text not null check (char_length(regiao_atendimento) between 2 and 200),
  -- INATIVO: pausado pelo dono. BLOQUEADO: ocultado pela equipe (o dono não reverte).
  status text not null default 'ATIVO' check (status in ('ATIVO','INATIVO','BLOQUEADO')),
  data_criacao timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index servicos_prestador_idx on public.servicos (prestador_id);
create index servicos_status_data_idx on public.servicos (status, data_criacao desc);

alter table public.categorias  enable row level security;
alter table public.bairros     enable row level security;
alter table public.prestadores enable row level security;
alter table public.servicos    enable row level security;
-- Sem policies: anon/authenticated não acessam nada. Só a chave secreta (API) acessa.

insert into public.categorias (id, nome, icone, descricao, ordem) values
  ('eletrica', 'Eletricista', '⚡', 'Tomadas, chuveiros, ventiladores, disjuntores e instalações elétricas da casa.', 1),
  ('hidraulica', 'Encanamento', '🚰', 'Vazamentos, torneiras, descargas, caixa d''água e desentupimento.', 2),
  ('reformas', 'Reformas e marcenaria', '🧱', 'Pintura, reboco, piso, móveis sob medida e consertos em madeira.', 3),
  ('refrigeracao', 'Refrigeração', '❄️', 'Instalação, limpeza e conserto de ar-condicionado.', 4),
  ('limpeza', 'Faxina e diarista', '🧹', 'Faxina de casa e apartamento, limpeza pós-obra e passadoria.', 5),
  ('beleza', 'Beleza', '💅', 'Manicure, cabelo, tranças e cuidados a domicílio.', 6),
  ('costura', 'Costura', '🧵', 'Ajustes, consertos de roupa e peças sob medida.', 7),
  ('alimentacao', 'Comida caseira', '🍲', 'Bolos, salgados, quentinhas e encomendas caseiras.', 8),
  ('aulas', 'Aulas e reforço', '📚', 'Reforço escolar, preparação para provas e aulas particulares.', 9),
  ('informatica', 'Informática', '💻', 'Formatação, manutenção de computador, impressora e Wi-Fi.', 10),
  ('fretes', 'Fretes e mudanças', '🚚', 'Carretos, pequenas mudanças e transporte de materiais.', 11),
  ('jardinagem', 'Jardinagem', '🌱', 'Corte de grama, poda, limpeza de quintal e plantio.', 12);

insert into public.bairros (nome) values
  ('Aldeota'),
  ('Barra do Ceará'),
  ('Benfica'),
  ('Bom Jardim'),
  ('Cambeba'),
  ('Centro'),
  ('Cidade dos Funcionários'),
  ('Cocó'),
  ('Edson Queiroz'),
  ('Fátima'),
  ('Jangurussu'),
  ('José de Alencar'),
  ('Lagoa Redonda'),
  ('Meireles'),
  ('Messejana'),
  ('Montese'),
  ('Papicu'),
  ('Parangaba'),
  ('Passaré'),
  ('Serrinha'),
  ('Varjota');
