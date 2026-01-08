-- Criando tabela de configurações do site
CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  wedding_date TIMESTAMP NOT NULL DEFAULT '2026-02-11 00:00:00',
  bride_name TEXT NOT NULL DEFAULT 'Sara',
  groom_name TEXT NOT NULL DEFAULT 'Edvan',
  story_text TEXT NOT NULL DEFAULT 'É com imenso amor e alegria que convidamos você para celebrar conosco o início de uma nova jornada.',
  location_name TEXT DEFAULT 'A definir',
  location_address TEXT DEFAULT '',
  location_maps_url TEXT DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT single_row CHECK (id = 1)
);

-- Inserir configurações padrão
INSERT INTO site_settings (id, wedding_date, bride_name, groom_name, story_text, location_name)
VALUES (
  1,
  '2026-02-11 00:00:00',
  'Sara',
  'Edvan',
  'É com imenso amor e alegria que convidamos você para celebrar conosco o início de uma nova jornada. Após compartilharmos tantos momentos especiais, chegou o momento de unirmos nossas vidas para sempre. Sua presença é fundamental para tornar este dia ainda mais memorável!',
  'A definir'
)
ON CONFLICT (id) DO NOTHING;
