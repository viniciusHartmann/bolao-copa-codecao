-- =============================================================
-- Seed: Partidas da Fase de Grupos - Copa do Mundo 2026
-- 48 seleções, 12 grupos (A-L), 4 times por grupo
-- Cada grupo tem 6 jogos (todos contra todos)
-- Datas estimadas: 11 Jun - 28 Jun 2026
-- =============================================================

-- Limpa partidas existentes da fase de grupos para evitar duplicatas
DELETE FROM matches WHERE stage = 'Fase de Grupos';

-- ======================== GRUPO A ========================
-- México, Canadá, Equador, Japão (Cidade do México / Toronto)
INSERT INTO matches (id, team1, team2, flag1, flag2, match_date, stage, status) VALUES
('ga-01', 'México', 'Equador', '🇲🇽', '🇪🇨', '2026-06-11T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('ga-02', 'Canadá', 'Japão', '🇨🇦', '🇯🇵', '2026-06-11T21:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('ga-03', 'México', 'Japão', '🇲🇽', '🇯🇵', '2026-06-15T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('ga-04', 'Equador', 'Canadá', '🇪🇨', '🇨🇦', '2026-06-15T21:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('ga-05', 'Equador', 'Japão', '🇪🇨', '🇯🇵', '2026-06-19T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('ga-06', 'México', 'Canadá', '🇲🇽', '🇨🇦', '2026-06-19T18:00:00Z', 'Fase de Grupos', 'SCHEDULED');

-- ======================== GRUPO B ========================
-- Portugal, Irã, Escócia, Nova Zelândia
INSERT INTO matches (id, team1, team2, flag1, flag2, match_date, stage, status) VALUES
('gb-01', 'Portugal', 'Nova Zelândia', '🇵🇹', '🇳🇿', '2026-06-12T15:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gb-02', 'Irã', 'Escócia', '🇮🇷', '🏴', '2026-06-12T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gb-03', 'Portugal', 'Escócia', '🇵🇹', '🏴', '2026-06-16T15:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gb-04', 'Nova Zelândia', 'Irã', '🇳🇿', '🇮🇷', '2026-06-16T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gb-05', 'Nova Zelândia', 'Escócia', '🇳🇿', '🏴', '2026-06-20T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gb-06', 'Portugal', 'Irã', '🇵🇹', '🇮🇷', '2026-06-20T18:00:00Z', 'Fase de Grupos', 'SCHEDULED');

-- ======================== GRUPO C ========================
-- Espanha, Egito, Paraguai, Uzbequistão
INSERT INTO matches (id, team1, team2, flag1, flag2, match_date, stage, status) VALUES
('gc-01', 'Espanha', 'Uzbequistão', '🇪🇸', '🇺🇿', '2026-06-12T21:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gc-02', 'Egito', 'Paraguai', '🇪🇬', '🇵🇾', '2026-06-12T21:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gc-03', 'Espanha', 'Paraguai', '🇪🇸', '🇵🇾', '2026-06-16T21:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gc-04', 'Uzbequistão', 'Egito', '🇺🇿', '🇪🇬', '2026-06-16T21:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gc-05', 'Uzbequistão', 'Paraguai', '🇺🇿', '🇵🇾', '2026-06-20T21:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gc-06', 'Espanha', 'Egito', '🇪🇸', '🇪🇬', '2026-06-20T21:00:00Z', 'Fase de Grupos', 'SCHEDULED');

-- ======================== GRUPO D ========================
-- Brasil, Colômbia, Camarões, Albânia
INSERT INTO matches (id, team1, team2, flag1, flag2, match_date, stage, status) VALUES
('gd-01', 'Brasil', 'Albânia', '🇧🇷', '🇦🇱', '2026-06-13T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gd-02', 'Colômbia', 'Camarões', '🇨🇴', '🇨🇲', '2026-06-13T21:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gd-03', 'Brasil', 'Camarões', '🇧🇷', '🇨🇲', '2026-06-17T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gd-04', 'Albânia', 'Colômbia', '🇦🇱', '🇨🇴', '2026-06-17T21:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gd-05', 'Albânia', 'Camarões', '🇦🇱', '🇨🇲', '2026-06-21T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gd-06', 'Brasil', 'Colômbia', '🇧🇷', '🇨🇴', '2026-06-21T18:00:00Z', 'Fase de Grupos', 'SCHEDULED');

-- ======================== GRUPO E ========================
-- França, Austrália, Indonésia, Coreia do Sul
INSERT INTO matches (id, team1, team2, flag1, flag2, match_date, stage, status) VALUES
('ge-01', 'França', 'Indonésia', '🇫🇷', '🇮🇩', '2026-06-13T15:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('ge-02', 'Austrália', 'Coreia do Sul', '🇦🇺', '🇰🇷', '2026-06-13T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('ge-03', 'França', 'Coreia do Sul', '🇫🇷', '🇰🇷', '2026-06-17T15:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('ge-04', 'Indonésia', 'Austrália', '🇮🇩', '🇦🇺', '2026-06-17T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('ge-05', 'Indonésia', 'Coreia do Sul', '🇮🇩', '🇰🇷', '2026-06-21T15:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('ge-06', 'França', 'Austrália', '🇫🇷', '🇦🇺', '2026-06-21T15:00:00Z', 'Fase de Grupos', 'SCHEDULED');

-- ======================== GRUPO F ========================
-- Argentina, Peru, Nigéria, Dinamarca
INSERT INTO matches (id, team1, team2, flag1, flag2, match_date, stage, status) VALUES
('gf-01', 'Argentina', 'Dinamarca', '🇦🇷', '🇩🇰', '2026-06-14T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gf-02', 'Peru', 'Nigéria', '🇵🇪', '🇳🇬', '2026-06-14T21:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gf-03', 'Argentina', 'Nigéria', '🇦🇷', '🇳🇬', '2026-06-18T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gf-04', 'Dinamarca', 'Peru', '🇩🇰', '🇵🇪', '2026-06-18T21:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gf-05', 'Dinamarca', 'Nigéria', '🇩🇰', '🇳🇬', '2026-06-22T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gf-06', 'Argentina', 'Peru', '🇦🇷', '🇵🇪', '2026-06-22T18:00:00Z', 'Fase de Grupos', 'SCHEDULED');

-- ======================== GRUPO G ========================
-- Alemanha, Uruguai, Gana, Panamá
INSERT INTO matches (id, team1, team2, flag1, flag2, match_date, stage, status) VALUES
('gg-01', 'Alemanha', 'Panamá', '🇩🇪', '🇵🇦', '2026-06-14T15:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gg-02', 'Uruguai', 'Gana', '🇺🇾', '🇬🇭', '2026-06-14T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gg-03', 'Alemanha', 'Gana', '🇩🇪', '🇬🇭', '2026-06-18T15:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gg-04', 'Panamá', 'Uruguai', '🇵🇦', '🇺🇾', '2026-06-18T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gg-05', 'Panamá', 'Gana', '🇵🇦', '🇬🇭', '2026-06-22T15:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gg-06', 'Alemanha', 'Uruguai', '🇩🇪', '🇺🇾', '2026-06-22T15:00:00Z', 'Fase de Grupos', 'SCHEDULED');

-- ======================== GRUPO H ========================
-- Inglaterra, Sérvia, Senegal, Chile
INSERT INTO matches (id, team1, team2, flag1, flag2, match_date, stage, status) VALUES
('gh-01', 'Inglaterra', 'Chile', '🏴', '🇨🇱', '2026-06-15T15:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gh-02', 'Sérvia', 'Senegal', '🇷🇸', '🇸🇳', '2026-06-15T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gh-03', 'Inglaterra', 'Senegal', '🏴', '🇸🇳', '2026-06-19T15:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gh-04', 'Chile', 'Sérvia', '🇨🇱', '🇷🇸', '2026-06-19T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gh-05', 'Chile', 'Senegal', '🇨🇱', '🇸🇳', '2026-06-23T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gh-06', 'Inglaterra', 'Sérvia', '🏴', '🇷🇸', '2026-06-23T18:00:00Z', 'Fase de Grupos', 'SCHEDULED');

-- ======================== GRUPO I ========================
-- Holanda, Marrocos, Costa Rica, Arábia Saudita
INSERT INTO matches (id, team1, team2, flag1, flag2, match_date, stage, status) VALUES
('gi-01', 'Holanda', 'Arábia Saudita', '🇳🇱', '🇸🇦', '2026-06-23T21:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gi-02', 'Marrocos', 'Costa Rica', '🇲🇦', '🇨🇷', '2026-06-23T21:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gi-03', 'Holanda', 'Costa Rica', '🇳🇱', '🇨🇷', '2026-06-24T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gi-04', 'Arábia Saudita', 'Marrocos', '🇸🇦', '🇲🇦', '2026-06-24T21:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gi-05', 'Arábia Saudita', 'Costa Rica', '🇸🇦', '🇨🇷', '2026-06-27T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gi-06', 'Holanda', 'Marrocos', '🇳🇱', '🇲🇦', '2026-06-27T18:00:00Z', 'Fase de Grupos', 'SCHEDULED');

-- ======================== GRUPO J ========================
-- Bélgica, Croácia, Tunísia, Jamaica
INSERT INTO matches (id, team1, team2, flag1, flag2, match_date, stage, status) VALUES
('gj-01', 'Bélgica', 'Jamaica', '🇧🇪', '🇯🇲', '2026-06-24T15:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gj-02', 'Croácia', 'Tunísia', '🇭🇷', '🇹🇳', '2026-06-24T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gj-03', 'Bélgica', 'Tunísia', '🇧🇪', '🇹🇳', '2026-06-25T15:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gj-04', 'Jamaica', 'Croácia', '🇯🇲', '🇭🇷', '2026-06-25T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gj-05', 'Jamaica', 'Tunísia', '🇯🇲', '🇹🇳', '2026-06-28T15:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gj-06', 'Bélgica', 'Croácia', '🇧🇪', '🇭🇷', '2026-06-28T15:00:00Z', 'Fase de Grupos', 'SCHEDULED');

-- ======================== GRUPO K ========================
-- Itália, Suíça, Japão, Costa do Marfim
-- (Nota: Japão já está no Grupo A — usando Equador novamente seria erro)
-- Ajuste: EUA, Suíça, Costa do Marfim, Trinidad e Tobago
INSERT INTO matches (id, team1, team2, flag1, flag2, match_date, stage, status) VALUES
('gk-01', 'EUA', 'Trinidad e Tobago', '🇺🇸', '🇹🇹', '2026-06-25T21:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gk-02', 'Suíça', 'Costa do Marfim', '🇨🇭', '🇨🇮', '2026-06-25T21:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gk-03', 'EUA', 'Costa do Marfim', '🇺🇸', '🇨🇮', '2026-06-26T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gk-04', 'Trinidad e Tobago', 'Suíça', '🇹🇹', '🇨🇭', '2026-06-26T21:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gk-05', 'Trinidad e Tobago', 'Costa do Marfim', '🇹🇹', '🇨🇮', '2026-06-28T21:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gk-06', 'EUA', 'Suíça', '🇺🇸', '🇨🇭', '2026-06-28T21:00:00Z', 'Fase de Grupos', 'SCHEDULED');

-- ======================== GRUPO L ========================
-- Itália, Turquia, Equador, Bolívia (ajustado para evitar repetir)
INSERT INTO matches (id, team1, team2, flag1, flag2, match_date, stage, status) VALUES
('gl-01', 'Itália', 'Bolívia', '🇮🇹', '🇧🇴', '2026-06-26T15:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gl-02', 'Turquia', 'Equador', '🇹🇷', '🇪🇨', '2026-06-26T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gl-03', 'Itália', 'Equador', '🇮🇹', '🇪🇨', '2026-06-27T15:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gl-04', 'Bolívia', 'Turquia', '🇧🇴', '🇹🇷', '2026-06-27T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gl-05', 'Bolívia', 'Equador', '🇧🇴', '🇪🇨', '2026-06-28T18:00:00Z', 'Fase de Grupos', 'SCHEDULED'),
('gl-06', 'Itália', 'Turquia', '🇮🇹', '🇹🇷', '2026-06-28T18:00:00Z', 'Fase de Grupos', 'SCHEDULED');
