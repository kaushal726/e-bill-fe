# Frontend for New Bill

### Site link

[Newbill](https://newbill.netlify.app/)

### Hosting: website and server on one address

iPhones block the login cookie when the website and the server are on different addresses, so
the website should pass `/api` on to the server:

1. On the host, add a rewrite rule above the `/*` one: `/api/*` to `https://<server address>/api/*`.
2. Set `VITE_APP_API_URL=/api` for the website and deploy it again.
3. Set `TRUST_PROXY_HOPS=2` for the server.
