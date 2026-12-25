create function public.prefisso_atlante(termine text)
returns table(id integer, nome text)
language sql stable security invoker set search_path = '' as $$
  select s.id, s.nome from public.scorte_atlante s
  where s.proprietario = (select auth.uid())
    and starts_with(lower(s.nome), lower(termine))
  order by s.id limit 50
$$;
