# Blackberry Py Development: website

The public website for **Blackberry-Py Development, LLC**, a Lexington, KY software development and technology consulting firm for community organizations, with sliding-scale pricing. It covers services, fee tiers, the client application, the Community Technology Access Fund, and the legal pages.

**Live:** https://blackberry-py.dev · **Source:** https://github.com/blackberry-py/website

---

## What's in the image

The site is built with Astro 7 into plain HTML, CSS and JS, then served by a small, non-root nginx. There's no Node.js and no application server at runtime.

| | |
|---|---|
| **Base** | `nginxinc/nginx-unprivileged:1.29-alpine` |
| **Runs as** | non-root nginx user |
| **Port** | `8080` (HTTP only; TLS is terminated by the reverse proxy in front) |
| **Health check** | `GET /healthz` returns `200 ok`, every 30s (built into the image) |
| **Content** | `/usr/share/nginx/html` (static build output) |
| **Config** | `/etc/nginx/conf.d/default.conf` |

**nginx is set up for:**

- Clean URLs (`/about` serves `about/index.html`) and a custom 404 page
- Caching: hashed `/_astro/` assets for 1 year (immutable), images, fonts and video for 1 week, and HTML `no-cache` so new deploys show up right away
- gzip for text assets
- Security headers: `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`
- The real visitor IP from `X-Forwarded-For` (trusted from private and Docker ranges only), so logs show visitors, not the proxy
- Relative redirects (`absolute_redirect off`), so it works behind any proxy hostname

HSTS isn't set here. Set it at the proxy, where HTTPS lives.

---

## Quick start

```sh
docker run -d --name blackberry-py-site -p 8080:8080 --restart unless-stopped blackberrypy/website:latest
```

Then open http://localhost:8080.

---

## Running behind Traefik (production)

Traefik terminates TLS and forwards plain HTTP to the container on port 8080.

```yaml
services:
  website:
    image: blackberrypy/website:latest
    restart: unless-stopped
    networks: [traefik]
    labels:
      - traefik.enable=true
      - traefik.docker.network=traefik
      - traefik.http.routers.bbpy.rule=Host(`blackberry-py.dev`) || Host(`www.blackberry-py.dev`)
      - traefik.http.routers.bbpy.entrypoints=websecure
      - traefik.http.routers.bbpy.tls.certresolver=letsencrypt
      - traefik.http.routers.bbpy.middlewares=bbpy-hsts
      - traefik.http.middlewares.bbpy-hsts.headers.stsSeconds=31536000
      - traefik.http.middlewares.bbpy-hsts.headers.stsIncludeSubdomains=true
      - traefik.http.services.bbpy.loadbalancer.server.port=8080

networks:
  traefik:
    external: true
```

Match the network, entrypoint and cert resolver names to your Traefik setup.

---

## Configuration is set at build time

This is a static site, so its settings are **written into the HTML when the image is built**. They're Docker **build args**, not runtime environment variables: passing `-e` to `docker run` changes nothing. To change one, rebuild the image.

| Build arg | Purpose | Default |
|---|---|---|
| `PUBLIC_APPLY_ENDPOINT` | Application form endpoint (Formgrid) | empty |
| `PUBLIC_CONTACT_ENDPOINT` | Contact / discovery-call form endpoint | empty |
| `PUBLIC_SPONSOR_ENDPOINT` | Fund sponsorship form endpoint (falls back to contact) | empty |
| `PUBLIC_FUND_CHECKOUT_URL` | Hosted checkout for fund contributions | empty |
| `PUBLIC_GTM_ID` | Google Tag Manager container | `GTM-WZ7CPLHX` |
| `PUBLIC_GA_MEASUREMENT_ID` | Direct GA4 fallback, used only if `PUBLIC_GTM_ID` is empty | empty |

With an endpoint left empty, that form shows a "not connected yet" message instead of sending. Every `PUBLIC_*` value is visible in the page source, so never put a secret in one.

### Building your own

```sh
git clone https://github.com/blackberry-py/website.git && cd website

docker build -t blackberrypy/website:latest \
  --build-arg PUBLIC_APPLY_ENDPOINT=https://formgrid-api.example.com/api/f/<apply-slug> \
  --build-arg PUBLIC_CONTACT_ENDPOINT=https://formgrid-api.example.com/api/f/<contact-slug> \
  --build-arg PUBLIC_SPONSOR_ENDPOINT=https://formgrid-api.example.com/api/f/<sponsor-slug> \
  --build-arg PUBLIC_FUND_CHECKOUT_URL=https://buy.stripe.com/<link> .
```

To build without analytics (for a staging image, say), add `--build-arg PUBLIC_GTM_ID=`.

For a multi-architecture image (Intel servers and Apple Silicon / ARM):

```sh
docker buildx build --platform linux/amd64,linux/arm64 \
  -t blackberrypy/website:latest --push .
```

---

## Tags

| Tag | Meaning |
|---|---|
| `latest` | Most recent production build of `main` |
| `<git-sha>` (recommended) | A specific commit, e.g. `blackberrypy/website:18ccaa1`. Pin this in production so deploys are repeatable and rollbacks are one tag change. |

---

## Forms and third-party services

- **Forms** post JSON to a self-hosted [Formgrid](https://github.com/allenarduino/formgrid) instance. The Formgrid host must send `Access-Control-Allow-Origin` for the site's origin; the repository README has the setup.
- **Analytics:** Google Tag Manager, with GA4 configured inside the container.
- **Chat:** Pip, via the Spaceship Thunderbolt widget.

The image itself makes no outbound connections. These services are loaded by visitors' browsers.

---

## Health and troubleshooting

```sh
docker inspect --format '{{.State.Health.Status}}' blackberry-py-site   # healthy
curl -s http://localhost:8080/healthz                                    # ok
docker logs -f blackberry-py-site                                        # nginx access and error logs
```

- **Forms say "not connected yet":** the image was built without that endpoint. Rebuild with the build arg.
- **Old content after a deploy:** HTML is served `no-cache`, so check that the new image is running (`docker ps`, image ID) and that no CDN in front is caching pages.
- **Logs show the proxy's IP:** the proxy must send `X-Forwarded-For` from a private or Docker address. Traefik does this by default.

---

**Blackberry-Py Development, LLC** · 271 W. Short St, Ste 410 #3270, Lexington, KY 40507 · contact@blackberry-py.dev
