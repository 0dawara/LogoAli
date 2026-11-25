-- Projetos Supabase novos não expõem tabelas do schema public automaticamente.
-- Só a API (chave secreta = role service_role) acessa o banco; anon e authenticated
-- continuam sem nenhum privilégio, além da RLS sem policies.
grant select, insert, update, delete on
  public.categorias, public.bairros, public.prestadores, public.servicos
to service_role;
