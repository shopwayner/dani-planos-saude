# Deploy da landing

O projeto é estático. Localmente ele usa a porta `5174`, mas em produção essa porta não é obrigatória: o site pode ser servido como arquivos estáticos gerados pelo build.

## 1. Cloudflare Pages grátis

1. Suba o projeto para um repositório Git.
2. No Cloudflare Pages, crie um projeto conectado ao repositório.
3. Configure:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Se for usar o admin com Supabase, configure as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
5. Publique.

## 2. Netlify grátis

1. Suba o projeto para um repositório Git.
2. No Netlify, crie um novo site conectado ao repositório.
3. Configure:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Se for usar o admin com Supabase, configure as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
5. Publique.

## 3. VPS própria

1. Rode o build:

```bash
npm install
npm run build
```

2. Copie a pasta `dist` para o servidor.
3. Sirva os arquivos com Nginx, Apache ou outro servidor estático.

Exemplo de raiz pública: `/var/www/dani-planos-de-saude/dist`.

## Variáveis opcionais de conteúdo

Para salvar conteúdo real pelo mini admin:

```text
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_CHAVE_ANON_PUBLICA
```

Para carregar um JSON externo opcional:

```text
VITE_CONTENT_JSON_URL=https://exemplo.com/siteContent.json
```

Se Supabase e JSON externo falharem, o site usa automaticamente o `src/content/siteContent.json` local.
