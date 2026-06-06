# Como atualizar preços e textos

Os preços, textos, contatos, tipos de planos, benefícios e dúvidas frequentes têm um fallback local em:

```text
src/content/siteContent.json
```

Também existe um mini administrador em:

```text
http://localhost:5174/admin
```

## Atualizar pelo mini admin

1. Rode o projeto com `npm run dev`.
2. Acesse `/admin`.
3. Edite os cards, tipos de plano ou contatos.
4. Clique em `Salvar conteúdo`.

Se o Supabase estiver configurado, o conteúdo é salvo de forma real para todos os visitantes. Se o Supabase não estiver configurado, o admin funciona em modo demonstração e salva apenas no navegador atual.

## Atualizar pelo Codex

Peça ao Codex para alterar o plano desejado. Exemplo:

```text
Atualize o preço do plano Unimed Vitória para R$ 230,00 no siteContent.json.
```

Depois rode:

```bash
npm run build
```

Se o build passar, a alteração está pronta para publicar.

## Atualizar manualmente

1. Abra `src/content/siteContent.json`.
2. Procure a área `featuredPlans`.
3. Altere `price`, `benefits`, `hospitals` ou outro campo necessário.
4. Salve o arquivo.
5. Rode `npm run build`.

## Supabase ou JSON externo

O site tenta usar Supabase quando as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` estão configuradas.

Ele também mantém suporte opcional a um JSON externo:

```text
VITE_CONTENT_JSON_URL
```

Se o Supabase e o JSON externo falharem, o site usa o conteúdo local de `src/content/siteContent.json`.
