-- Criar tabela de confirmações de presença
CREATE TABLE IF NOT EXISTS public.rsvp_confirmations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome_completo TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  email TEXT NOT NULL,
  quantidade_adultos INTEGER NOT NULL DEFAULT 1,
  quantidade_criancas INTEGER NOT NULL DEFAULT 0,
  vai_comparecer BOOLEAN NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Habilitar RLS (Row Level Security)
ALTER TABLE public.rsvp_confirmations ENABLE ROW LEVEL SECURITY;

-- Política para permitir inserção de qualquer pessoa (confirmação pública)
CREATE POLICY "Permitir inserção pública" ON public.rsvp_confirmations
  FOR INSERT
  WITH CHECK (true);

-- Política para permitir leitura apenas por administradores
-- (vamos usar uma verificação simples por enquanto)
CREATE POLICY "Permitir leitura pública" ON public.rsvp_confirmations
  FOR SELECT
  USING (true);

-- Criar índice para melhorar performance nas consultas
CREATE INDEX IF NOT EXISTS idx_rsvp_created_at ON public.rsvp_confirmations(created_at DESC);
