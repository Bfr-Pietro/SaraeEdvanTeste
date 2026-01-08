-- Criar tabela de configurações do site
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_date DATE NOT NULL DEFAULT '2026-02-11',
  special_message TEXT,
  location TEXT,
  event_time TIME,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Habilitar RLS
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Política para permitir leitura pública
CREATE POLICY "Permitir leitura pública de configurações" ON public.site_settings
  FOR SELECT
  USING (true);

-- Política para permitir atualização (admin apenas - por enquanto permitindo todos)
CREATE POLICY "Permitir atualização de configurações" ON public.site_settings
  FOR UPDATE
  USING (true);

-- Política para permitir inserção
CREATE POLICY "Permitir inserção de configurações" ON public.site_settings
  FOR INSERT
  WITH CHECK (true);

-- Inserir configurações padrão
INSERT INTO public.site_settings (wedding_date, special_message, location, event_time)
VALUES (
  '2026-02-11',
  'É com imenso amor e alegria que convidamos você para celebrar conosco o início de uma nova jornada. Após compartilharmos tantos momentos especiais, chegou o momento de unirmos nossas vidas para sempre. Sua presença é fundamental para tornar este dia ainda mais memorável!',
  '',
  '18:00:00'
)
ON CONFLICT DO NOTHING;
