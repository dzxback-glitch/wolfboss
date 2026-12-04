# WolfBoss

Telegram mini-app powered by Cloudflare Workers and D1.

## Cloudflare configuration

Required Worker bindings and secrets:

- D1 database binding: `DB`
- Secret: `BOT_TOKEN`
- Secret: `ADMIN_ID` (Telegram numeric admin ID)
- Secret: `SETUP_SECRET` (generate a unique random value of at least 32 characters)

### First-time setup

The setup endpoint is intentionally protected. Send a **POST** request to `/setup` with this header:

```http
X-Setup-Secret: <your SETUP_SECRET value>
```

Do not put the setup secret in a URL, frontend code, repository, or chat. Configure it as a Cloudflare Worker secret first. The endpoint rejects GET requests and requests with a missing or invalid secret.

The Worker creates/updates the D1 schema and configures the Telegram webhook after the request is authorized.

## Security notes

- Telegram Mini App `initData` is verified server-side, including its hash and authentication timestamp.
- Referral reward state and payout updates are performed in a single D1 batch.
- Never commit real bot tokens, admin credentials, or setup secrets.
