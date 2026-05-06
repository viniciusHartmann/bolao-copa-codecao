# 🏆 Bolão Copa do Mundo

Monorepo com backend e frontend para gerenciar um bolão da Copa do Mundo com cartas especiais.

## Estrutura

```
bolao-copa-codecao/
├── packages/
│   ├── backend/          # API Node.js + Express + Prisma + TypeScript
│   └── frontend/         # React + Vite + Ant Design + TypeScript
└── package.json          # Workspace root (npm workspaces)
```

## Pré-requisitos

- Node.js 18+
- PostgreSQL rodando localmente
- npm 8+

## Instalação

```bash
# Na raiz do projeto
npm install
```

## Configuração do banco de dados

```bash
# Copie o .env.example e preencha com suas credenciais
cp packages/backend/.env.example packages/backend/.env
```

Edite `packages/backend/.env`:
```env
DATABASE_URL="postgresql://seu_usuario:sua_senha@localhost:5432/bolao_copa?schema=public"
JWT_SECRET="uma_chave_secreta_longa_e_segura"
```

## Iniciar banco de dados

```bash
cd packages/backend
npm run db:generate   # Gera o Prisma Client
npm run db:migrate    # Cria as tabelas no banco
```

## Iniciar em desenvolvimento

```bash
# Na raiz (inicia backend e frontend simultaneamente)
npm run dev

# Ou separadamente:
npm run dev -w packages/backend   # Porta 3001
npm run dev -w packages/frontend  # Porta 5173
```

---

## Funcionalidades

### Grupos
- Crie grupos com código único de 8 caracteres
- Compartilhe o código para outros entrarem
- Cada usuário pode estar em múltiplos grupos

### Apostas
- Aposte em qualquer partida enquanto não finalizada
- Palpites: Time 1 vence, Time 2 vence ou Empate
- **+1 ponto** por acerto, **0** por erro

### 🃏 Cartas Especiais (1 uso por carta por bolão)

| Carta | Efeito |
|-------|--------|
| ⚡ **Dobro** | Acertou = **+2 pts** / Errou = **-2 pts** (pode ficar negativo) |
| 🛡️ **Passar** | Garante **+1 pt** independente do resultado |
| 👥 **Acompanhar** | Copia o resultado de outro apostador do grupo |

### Ranking
- Classificação em tempo real por grupo
- Visualização das cartas ainda disponíveis de cada participante
- Destaque para o líder atual
