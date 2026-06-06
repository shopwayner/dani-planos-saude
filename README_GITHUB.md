# GitHub do projeto Dani Planos de Saúde

Use este guia para publicar o código no GitHub sem misturar com outros projetos.

## Repositório

Nome sugerido:

```text
dani-planos-saude
```

## Antes de enviar

Confira que o terminal está no projeto certo:

```powershell
Get-Location
```

O caminho precisa ser:

```text
C:\Projetos Codex PC\Dani Planos de Saude
```

Não rode comandos Git em `C:\Projetos Codex PC` nem em pastas de outros projetos.

## Arquivos que não devem ir para GitHub

O `.gitignore` protege:

- `node_modules`
- `dist`
- `.env`
- `.env.local`
- `.env.production`

Não coloque chaves reais do Supabase em arquivos versionados. Use apenas modelos sem segredo:

- `.env.example`
- `.env.production.example`

## Criar o repositório no GitHub

1. Abra o GitHub.
2. Clique em `New repository`.
3. Nomeie como `dani-planos-saude`.
4. Escolha público ou privado.
5. Não crie README automático se for subir este projeto completo.

## Enviar o projeto pela primeira vez

Dentro de:

```text
C:\Projetos Codex PC\Dani Planos de Saude
```

rode:

```bash
git init
git add .
git commit -m "Preparar landing Dani Planos de Saúde"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/dani-planos-saude.git
git push -u origin main
```

## O que deve subir

Envie:

- código React/Vite;
- imagens públicas necessárias em `public/`;
- arquivos Docker;
- `supabase/setup.sql`;
- documentação.

Não envie:

- `node_modules`;
- `dist`;
- `.env`;
- `.env.local`;
- `.env.production`;
- chaves reais;
- senhas.

## Atualizar depois

Fluxo recomendado:

1. Alterar no Codex.
2. Rodar build:

```bash
npm run build
```

3. Conferir mudanças:

```bash
git status
```

4. Commitar e enviar:

```bash
git add .
git commit -m "Descrever alteração"
git push
```

5. Na VPS, puxar atualização:

```bash
cd /opt/dani-planos-saude
git pull
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

## Segurança

O frontend usa apenas:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Nunca use `SERVICE_ROLE_KEY` no frontend ou em arquivo versionado.
