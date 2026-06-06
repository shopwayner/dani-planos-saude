# Configuração do Supabase

Este projeto usa o Supabase hospedado na nuvem para:

- login do `/admin` com Supabase Auth;
- banco de conteúdo na tabela `site_content`;
- upload de imagens no Storage, bucket `site-assets`.

Não use banco local na VPS, backend próprio ou Supabase self-hosted para este projeto.

## Criar o projeto

1. Acesse o Supabase.
2. Crie um novo projeto com o nome sugerido:

```text
dani-planos-saude
```

3. Aguarde o projeto ficar pronto.

## Pegar as variáveis

No painel do Supabase:

1. Abra `Project Settings`.
2. Abra `API`.
3. Copie a `Project URL`.
4. Use esse valor em:

```env
VITE_SUPABASE_URL=
```

5. Copie a chave pública `anon public`.
6. Use esse valor em:

```env
VITE_SUPABASE_ANON_KEY=
```

Nunca use `service_role` no frontend.

## Rodar o SQL

1. Abra `SQL Editor` no Supabase.
2. Copie o conteúdo do arquivo:

```text
supabase/setup.sql
```

3. Execute o SQL.

Esse SQL cria:

- tabela `site_content`;
- campo `content jsonb`;
- campo `updated_at`;
- RLS;
- leitura pública do conteúdo;
- insert/update para usuário autenticado;
- bucket `site-assets`;
- políticas de leitura e upload no Storage.

## Criar o usuário da Dani

1. Abra `Authentication`.
2. Abra `Users`.
3. Clique em `Add user`.
4. Informe o e-mail da Dani.
5. Defina uma senha provisória.
6. Depois, troque a senha pelo painel do Supabase ou pelo fluxo de recuperação de senha.

Não escreva essa senha em nenhum arquivo do projeto.

## Testar login no /admin

1. Configure as variáveis no PC em `.env.local`.
2. Rode:

```bash
npm run dev
```

3. Acesse:

```text
http://localhost:5174/admin
```

4. Entre com o e-mail e senha criados no Supabase.

## Testar upload de banner

1. Entre no `/admin`.
2. Abra `Planos em destaque`.
3. Escolha Meridional, Unimed, Samp ou Estudantil.
4. Clique em `Trocar imagem`.
5. Escolha uma imagem.
6. Clique em `Salvar conteúdo`.
7. Abra a landing pública e confira se o banner novo aparece.

## Testar edição de texto

1. Entre no `/admin`.
2. Edite um texto simples, por exemplo o título do hero.
3. Clique em `Salvar conteúdo`.
4. Abra a landing pública.
5. Confira se o texto mudou.

## Produção

Na VPS, crie `.env.production` com:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_CHAVE_ANON_PUBLICA
```

Arquivos reais de ambiente não devem ir para o GitHub.
