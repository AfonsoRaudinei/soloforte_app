# PromptForge Local

PWA pessoal para gerar prompts técnicos usando arquivos `.md`, storage local e OpenRouter.

## O que vem pronto

- Frontend PWA em HTML/CSS/JS puro.
- Upload de arquivos `.md`.
- Storage local via IndexedDB.
- Histórico de prompts.
- Perfis de geração:
  - Prompt Codex
  - Auditoria
  - PRD `.md`
  - Entender projeto
  - Resumir arquivos
- Backend Node.js/Express.
- API Key protegida no `.env`.
- Integração com OpenRouter `/api/v1/chat/completions`.
- Fallback entre modelos por perfil.
- Configuração padrão usando `openrouter/free`.

## Estrutura

```txt
promptforge-local/
├── backend/
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── server.js
│       ├── openrouter.js
│       ├── promptProfiles.js
│       └── promptTemplates.js
│
├── frontend/
│   ├── index.html
│   ├── manifest.json
│   ├── service-worker.js
│   └── src/
│       ├── app.js
│       ├── storage.js
│       └── styles.css
│
└── docs/
    ├── 00_contexto_fixo.md
    ├── 01_arquitetura.md
    ├── 02_rotas_oficiais.md
    ├── 03_design_system.md
    ├── 04_regras_codex.md
    ├── 05_template_auditoria.md
    └── 06_template_prd.md
```

## Como rodar

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
```

Edite o `.env`:

```env
OPENROUTER_API_KEY=sua_chave_openrouter
PORT=8787
OPENROUTER_SITE_URL=http://localhost:5173
OPENROUTER_APP_NAME=PromptForge Local
```

Depois rode:

```bash
npm run dev
```

Backend ficará em:

```txt
http://localhost:8787
```

### 2. Frontend

Abra outro terminal:

```bash
cd frontend
python3 -m http.server 5173
```

Acesse:

```txt
http://localhost:5173
```

## Uso recomendado

1. Suba os arquivos `.md` da pasta `docs`.
2. Escolha o modo:
   - `Prompt Codex`
   - `Auditoria`
   - `PRD`
   - `Entender Projeto`
   - `Resumo`
3. Descreva o objetivo.
4. Clique em `Gerar`.
5. Copie ou salve o resultado.

## Observação importante

Não coloque a chave do OpenRouter no frontend. Ela deve ficar apenas no backend, dentro do `.env`.

## Padrão seguro para GitHub

- O arquivo `backend/.env` é local e está ignorado no git.
- O arquivo versionado é apenas `backend/.env.example` (sem segredo real).
- Antes de subir para o GitHub, confirme que nenhuma chave foi parar em arquivos de frontend, docs ou HTML.

## Publicação no GitHub Pages

- A raiz do repositório agora tem `index.html` que redireciona para `frontend/`.
- No GitHub: `Settings > Pages > Build and deployment`.
- Em `Source`, selecione `Deploy from a branch`.
- Selecione `Branch: main` e `Folder: / (root)`.
- A URL principal do Pages abrirá o chat em `frontend/` automaticamente.

Observação:
- O frontend no Pages precisa de um backend publicado para gerar prompts.
- Se o backend não estiver publicado, altere o campo `Backend` da tela para a URL real da sua API.
