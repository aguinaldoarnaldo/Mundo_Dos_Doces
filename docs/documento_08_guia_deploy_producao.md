# Documento 08 — Guia de Deploy em Produção (Mimo Gourmet)

## 1. Opção recomendada: VPS com Docker (`docker-compose.yml`)
Esta opção mantém **PostgreSQL** e os **uploads de imagens (`uploads/`)** persistentes em volumes Docker.

1. Copia o projeto para o servidor (via `git clone`).
2. Cria o `.env` no servidor com senhas fortes:
   ```env
   POSTGRES_PASSWORD="SENHA_FORTE_DO_POSTGRES"
   ADMIN_PASSWORD="SENHA_FORTE_DO_ADMIN"
   ADMIN_SESSION_SECRET="GERAR_32_OU_MAIS_CARACTERES_ALEATORIOS"
   FORCE_SECURE_COOKIES="true"
   NEXT_PUBLIC_WHATSAPP_NUMBER="244956608576"
   NEXT_PUBLIC_MULTICAIXA_EXPRESS="956608576"
   NEXT_PUBLIC_STORE_IBAN="AO06..."
   NEXT_PUBLIC_PICKUP_ADDRESS="Morada oficial da Mimo Gourmet"
   ```
   > Para gerar um segredo forte: `openssl rand -hex 32`
3. Inicia os serviços:
   ```bash
   docker compose up -d --build
   ```
4. Popula categorias/zonas/produtos iniciais (apenas na primeira vez):
   ```bash
   docker compose exec app npm run db:seed
   ```
5. Configura um reverse proxy com HTTPS (ex.: **Caddy** ou **Nginx + Certbot**) a apontar o teu domínio para `http://127.0.0.1:3000`.

## 2. Backup diário do PostgreSQL (cron no VPS)
```bash
0 3 * * * docker compose -f /caminho/mimo/docker-compose.yml exec -T db pg_dump -U postgres mimo > /backups/mimo_$(date +\%F).sql
```

## 3. Verificação após deploy
- `https://teudominio.com/api/health` → `{"status":"ok","database":"connected"}`
- `https://teudominio.com/` → cardápio carrega do PostgreSQL
- `https://teudominio.com/pedido` → consulta por código `MIMO-XXXX`
- `https://teudominio.com/admin` → exige login com `ADMIN_PASSWORD`

## 4. Nota se usares plataforma Serverless (ex.: Vercel)
O disco local não é persistente em serverless. Nesse caso:
- Usa um PostgreSQL gerido (Neon, Supabase ou Railway).
- Adapta `src/app/api/uploads/route.ts` para guardar imagens em **Cloudflare R2, AWS S3, Cloudinary ou Supabase Storage**.
