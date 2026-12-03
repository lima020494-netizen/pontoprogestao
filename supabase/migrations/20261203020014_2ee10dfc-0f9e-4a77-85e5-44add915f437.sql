REVOKE EXECUTE ON FUNCTION public.registrar_ponto(uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.registrar_ponto(uuid, text, text) TO service_role;