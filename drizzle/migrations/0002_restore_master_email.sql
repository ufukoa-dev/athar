CREATE OR REPLACE FUNCTION public.initialize_account() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
IF TG_OP='INSERT' THEN
 INSERT INTO public.profiles(id,display_name) VALUES(NEW.id,coalesce(NEW.raw_user_meta_data->>'display_name','')) ON CONFLICT(id) DO NOTHING;
 IF lower(NEW.email) <> 'berrahmaomarfarouk@gmail.com' THEN INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'subscriber') ON CONFLICT DO NOTHING; END IF;
END IF;
IF lower(NEW.email)='berrahmaomarfarouk@gmail.com' AND NEW.email_confirmed_at IS NOT NULL THEN
 INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'master') ON CONFLICT DO NOTHING;
END IF;
RETURN NEW; END $$;