# --- Build Angular (prod) ---
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Angular 18 usa builder "application"; salida va a dist/<app>/browser
RUN npm run build -- --configuration production

# --- Nginx para servir la SPA ---
FROM nginx:alpine
# reemplaza conf por defecto
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
# copia la build (nota el */browser)
COPY --from=build /app/dist/*/browser/ /usr/share/nginx/html/
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1/ || exit 1
