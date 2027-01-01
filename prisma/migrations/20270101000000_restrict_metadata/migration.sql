-- Application traffic must not be able to edit migration history.
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'docmint_app') THEN
    REVOKE ALL ON TABLE public._prisma_migrations FROM docmint_app;
  END IF;
END $$;
