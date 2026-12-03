CREATE TABLE public.empresa_vinculos (
  email_vinculada text PRIMARY KEY CHECK (email_vinculada = lower(email_vinculada)),
  email_master text NOT NULL CHECK (email_master = lower(email_master) AND email_master <> email_vinculada),
  nome text,
  cnpj text,
  origem text NOT NULL DEFAULT 'nova',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX empresa_vinculos_master_idx ON public.empresa_vinculos (email_master);
GRANT SELECT ON public.empresa_vinculos TO authenticated;
GRANT ALL ON public.empresa_vinculos TO service_role;
ALTER TABLE public.empresa_vinculos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Master e vinculada leem vinculo" ON public.empresa_vinculos FOR SELECT TO authenticated
  USING (email_master = lower((SELECT auth.jwt() ->> 'email')) OR email_vinculada = lower((SELECT auth.jwt() ->> 'email')));

CREATE OR REPLACE FUNCTION public.contas_vinculadas()
RETURNS text[] LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT coalesce(array_agg(v.email_vinculada), '{}'::text[])
  FROM public.empresa_vinculos v JOIN auth.users u ON lower(u.email) = v.email_master
  WHERE u.id = auth.uid() AND u.email_confirmed_at IS NOT NULL
$$;
REVOKE EXECUTE ON FUNCTION public.contas_vinculadas() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.contas_vinculadas() TO authenticated, service_role;

DO $$
DECLARE t text; c text;
BEGIN
  FOR t, c IN SELECT * FROM (VALUES ('dados','conta'),('feriados','conta'),('empregador','email_dono'),('escala','email_dono'),('funcionarios','email_dono'),('logs','email_dono'),('pontos','email_dono')) x(t,c) LOOP
    EXECUTE format('DROP POLICY IF EXISTS isolamento_conta ON public.%I', t);
    EXECUTE format($p$CREATE POLICY isolamento_conta ON public.%I FOR ALL TO authenticated
      USING (lower(%I) = ANY (ARRAY[lower((SELECT auth.jwt() ->> 'email')), (SELECT public.suporte_conta()), (SELECT public.conta_gestor())]) OR lower(%I) IN (SELECT unnest(public.contas_vinculadas())))
      WITH CHECK (lower(%I) = ANY (ARRAY[lower((SELECT auth.jwt() ->> 'email')), (SELECT public.suporte_conta()), (SELECT public.conta_gestor())]) OR lower(%I) IN (SELECT unnest(public.contas_vinculadas())))$p$, t, c, c, c, c);
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION public.sincronizar_gestor_vinculos()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE dono text := lower(NEW.conta);
BEGIN
  IF NEW.chave <> 'gerenciadores' THEN RETURN NEW; END IF;
  IF dono <> lower(coalesce(auth.jwt()->>'email','')) AND auth.role() <> 'service_role'
     AND NOT (dono = ANY (public.contas_vinculadas())) THEN RETURN NEW; END IF;
  DELETE FROM public.gestor_vinculos WHERE email_dono = dono;
  INSERT INTO public.gestor_vinculos(email_gestor, email_dono, nome, funcao)
  SELECT DISTINCT ON (e) e, dono, g->>'nome', g->>'funcao'
  FROM (SELECT g, lower(trim(g->>'email')) e, ord FROM jsonb_array_elements(
          CASE WHEN jsonb_typeof(NEW.valor)='array' THEN NEW.valor ELSE '[]'::jsonb END) WITH ORDINALITY t(g, ord)) x
  WHERE e LIKE '%@%' AND e <> dono AND coalesce((g->>'is_hidden')::boolean,false) = false
    AND ord <= 50
  ORDER BY e
  LIMIT 4
  ON CONFLICT (email_gestor) DO NOTHING;
  RETURN NEW;
END $function$;