# Deploy na VPS Hostinger com Docker

Modelo recomendado deste projeto:

```text
Codex local -> GitHub -> VPS Hostinger com Docker -> Subdomínio da Dani
                                  |
                                  -> Supabase para Auth, banco e Storage
```

A VPS serve apenas o site React/Vite já buildado. O `/admin` roda no mesmo site. O login vem do Supabase Auth, os textos editáveis vêm da tabela `site_content` e as imagens editáveis vêm do Supabase Storage no bucket `site-assets`.

Não use banco local na VPS, backend Node/Express, nem Supabase self-hosted.

## Acessos esperados

```text
Landing pública: https://dani.MEUDOMINIO.com.br
Admin da Dani:   https://dani.MEUDOMINIO.com.br/admin
```

## Dados da VPS

```text
IP: 91.108.126.195
Sistema: Ubuntu 24.04 com Docker
Subdomínio: dani.MEUDOMINIO.com.br
```

## Criar repositório GitHub

Crie um repositório chamado:

```text
dani-planos-saude
```

Depois envie este projeto para o GitHub seguindo `README_GITHUB.md`.

## Configurar Supabase

Antes de subir a versão final, configure o Supabase seguindo:

```text
README_SUPABASE_SETUP.md
```

Variáveis necessárias:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_CHAVE_ANON_PUBLICA
```

Nunca use `SERVICE_ROLE_KEY` no frontend.

## Entrar na VPS

```bash
ssh usuario@91.108.126.195
```

## Criar pasta do projeto

```bash
sudo mkdir -p /opt/dani-planos-saude
sudo chown -R $USER:$USER /opt/dani-planos-saude
cd /opt/dani-planos-saude
```

## Clonar o repositório

```bash
git clone https://github.com/SEU_USUARIO/dani-planos-saude.git .
```

## Criar .env.production

```bash
cp .env.production.example .env.production
nano .env.production
```

Preencha:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_CHAVE_ANON_PUBLICA
```

O arquivo `.env.production` não deve ir para o GitHub.

## Subir com Docker Compose

Na VPS, dentro de `/opt/dani-planos-saude`:

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

O container serve internamente na porta `80`, mas fica exposto apenas no localhost da VPS:

```text
127.0.0.1:8084
```

Não use portas `80` e `443` diretamente no container, porque elas devem ficar para o proxy HTTPS.

## Testar localmente na VPS

```bash
curl http://127.0.0.1:8084
```

Se retornar HTML, o container está servindo o site.

## Configurar DNS

No painel DNS do domínio, crie:

```text
Tipo: A
Nome: dani
Valor: 91.108.126.195
TTL: automático ou 3600
```

## Configurar proxy HTTPS

Antes de mexer em proxy, confira se já existe serviço nas portas `80` e `443`:

```bash
sudo ss -tulpn | grep -E ':80|:443'
```

### Caddy

Exemplo de `Caddyfile`:

```caddyfile
dani.MEUDOMINIO.com.br {
  reverse_proxy 127.0.0.1:8084
}
```

### Nginx Proxy Manager

1. Crie um `Proxy Host`.
2. Domain Names: `dani.MEUDOMINIO.com.br`.
3. Forward Hostname/IP: `127.0.0.1`.
4. Forward Port: `8084`.
5. Ative `Block Common Exploits`.
6. Em `SSL`, solicite certificado Let's Encrypt.
7. Ative `Force SSL`.

## Testar no navegador

```text
https://dani.MEUDOMINIO.com.br
https://dani.MEUDOMINIO.com.br/admin
```

## Atualizar depois

Depois de alterar o projeto no Codex e enviar para GitHub:

```bash
cd /opt/dani-planos-saude
git pull
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

## Rotas

O `nginx.conf` tem fallback SPA:

- `/` abre a landing;
- `/admin` abre o painel;
- refresh em `/admin` não gera 404.

## Admin da Dani

Com Supabase configurado, a Dani pode:

- editar textos da landing;
- editar WhatsApp e Instagram;
- trocar foto dela;
- trocar banners mensais;
- editar FAQ;
- salvar no Supabase e ver na landing pública.
