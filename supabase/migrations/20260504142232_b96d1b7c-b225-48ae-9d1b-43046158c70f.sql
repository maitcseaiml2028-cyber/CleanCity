
CREATE TYPE complaint_status AS ENUM ('pending','assigned','in_progress','waiting_approval','resolved','rejected','reopened');

CREATE TABLE public.complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  description TEXT NOT NULL,
  phone TEXT NOT NULL,
  image_url TEXT NOT NULL,
  after_image_url TEXT,
  status complaint_status NOT NULL DEFAULT 'pending',
  reject_reason TEXT,
  priority TEXT NOT NULL DEFAULT 'normal',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_complaints_phone ON public.complaints(phone);
CREATE INDEX idx_complaints_status ON public.complaints(status);
CREATE INDEX idx_complaints_created ON public.complaints(created_at DESC);

ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read complaints" ON public.complaints FOR SELECT USING (true);
CREATE POLICY "Public insert complaints" ON public.complaints FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update complaints" ON public.complaints FOR UPDATE USING (true);

CREATE OR REPLACE FUNCTION public.tg_set_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;$$;

CREATE TRIGGER complaints_updated_at BEFORE UPDATE ON public.complaints
FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

INSERT INTO storage.buckets (id, name, public) VALUES ('complaints','complaints', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read complaint images" ON storage.objects FOR SELECT USING (bucket_id = 'complaints');
CREATE POLICY "Public upload complaint images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'complaints');
