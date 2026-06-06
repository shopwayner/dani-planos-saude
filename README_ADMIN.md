# Mini administrador

O painel fica em:

`http://localhost:5174/admin`

Em produção, use:

`https://dani.MEUDOMINIO.com.br/admin`

## O que é editável

O `/admin` edita todo o conteúdo visível da landing pública:

- Cabeçalho: nome/logo, itens do menu e texto do botão de WhatsApp.
- Hero: título, texto, botões, foto da Dani, selo e texto de clientes/avaliação.
- Operadoras: nome, logo, ordem e ativo/inativo.
- Tipos de planos: título, descrição curta, botão, modal, descrição detalhada, mensagem de WhatsApp, ordem e ativo/inativo.
- Benefícios: ícone, título, descrição, ordem e ativo/inativo.
- Planos em destaque: banner, título interno, botão, mensagem de WhatsApp, ordem, ativo/inativo, data de início e data de fim.
- Formulário de cotação: título, placeholders, opções de tipo de plano, opções de vidas, botão, privacidade e mensagem enviada ao WhatsApp.
- Card “Fale com a Dani”: WhatsApp, Instagram, região e horário.
- FAQ: pergunta, resposta, ordem e ativo/inativo.
- CTA final: título, subtítulo, botão e mensagem de WhatsApp.
- Rodapé: marca, descrição, telefone, Instagram, aviso legal e direitos autorais.
- Aparência básica: cores principais, cor do WhatsApp, cor do rodapé, SEO e favicon.

## Login

O `/admin` usa Supabase Auth com e-mail e senha. Sem Supabase configurado, o painel fica bloqueado e mostra:

`Para salvar alterações e trocar imagens, configure o Supabase.`

## Salvamento

- Com Supabase configurado: salva na tabela `site_content`, linha `main`.
- Sem Supabase: a landing usa `src/content/siteContent.json` como fallback local, mas o admin não publica alterações reais.

## Upload de imagens

O upload real pelo admin usa Supabase Storage, bucket `site-assets`, para:

- foto da Dani;
- banners Meridional, Unimed, Samp e Estudantil;
- logos de operadoras;
- favicon.

Nunca use `SERVICE_ROLE_KEY` no frontend.

## Configurar Supabase

O passo a passo completo está em `README_SUPABASE_SETUP.md`.

1. Crie um projeto no Supabase.
2. No SQL Editor, execute `supabase/setup.sql`.
3. Em Authentication, crie o usuário da Dani com e-mail e senha.
4. Configure:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_CHAVE_ANON
```

## Publicar alterações

Depois do login, edite o conteúdo desejado e clique em `Salvar conteúdo`. Para imagens, clique em `Trocar imagem`, escolha o arquivo e depois clique em `Salvar conteúdo`.
