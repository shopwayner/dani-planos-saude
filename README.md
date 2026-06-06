# Dani Planos de Saúde

Landing page estática criada com React, Vite e TypeScript para a consultoria Dani Planos de Saúde.

## Rodar localmente

```bash
npm install
npm run dev
```

O site local usa a porta `5174`:

```text
http://localhost:5174
```

O mini administrador fica em:

```text
http://localhost:5174/admin
```

## Estrutura principal

- `src/App.tsx`: landing pública, formulário, modal dos tipos de plano e botões de WhatsApp.
- `src/Admin.tsx`: mini administrador separado da landing pública.
- `src/App.css`: estilos responsivos da landing e do admin.
- `src/content/siteContent.json`: fallback local com textos, contatos, planos, FAQ e preços editáveis.
- `src/lib/content.ts`: carrega Supabase, JSON externo opcional, demonstração local ou fallback local.
- `src/lib/supabase.ts`: cliente Supabase opcional.
- `src/lib/whatsapp.ts`: montagem dos links de WhatsApp.
- `public/images/`: imagens públicas do site.

## Foto da Dani

A foto real já está em:

```text
public/images/foto-dani.jpg
```

O hero também está preparado para usar `public/images/foto-dani.png` caso essa versão seja adicionada.

## Conteúdo editável

O projeto tem suporte a Supabase para persistência real do mini admin. Sem Supabase configurado, o admin funciona em modo demonstração e salva apenas no navegador atual, com aviso visível na tela.

Veja `README_ADMIN.md` para configurar o Supabase.
