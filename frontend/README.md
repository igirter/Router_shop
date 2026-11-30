# Router Shop storefront

A React and Vite client for the [Router Shop API](../README.md#api). The catalog loads products from the API, and the order form posts the selected product and delivery details to `/api/checkouts`.

For the storefront with its API and broker, follow the [Compose instructions](../README.md#run-locally). To work on the frontend separately, use Node.js 24 and run these commands from this directory:

```sh
npm ci
npm run lint
npm run build
SHOP_API_ORIGIN=http://127.0.0.1:8080 npm run dev -- --host 127.0.0.1
```

The last command expects a running API at the specified origin. Vite proxies requests under `/api` there. Inside Compose, the default origin is `http://backend:8000`. A standalone production deployment needs its own reverse proxy for `/api`.
