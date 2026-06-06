# AGENTS.md

## Escopo obrigatório

Trabalhe somente dentro desta pasta:

```text
C:\Projetos Codex PC\Dani Planos de Saude
```

Não altere arquivos fora deste projeto.

## Projeto

- Landing page estática com React, Vite e TypeScript.
- Mini administrador em `/admin`.
- Persistência real opcional via Supabase.
- Fallback local em `src/content/siteContent.json`.
- Sem deploy automático.
- Porta local obrigatória: `5174`.
- Não usar a porta `5173`.

## Conteúdo

Textos, preços, contatos, planos e FAQ têm fallback em:

```text
src/content/siteContent.json
```

Quando `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` estiverem configuradas, o admin salva na tabela `site_content`.

## Imagens

A imagem `public/images/referencia-landing-aprovada.png` é a referência visual aprovada.

A foto real da Dani fica em:

```text
public/images/foto-dani.jpg
```

O hero também aceita:

```text
public/images/foto-dani.png
```
