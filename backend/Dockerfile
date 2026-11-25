FROM node:22-bookworm-slim
ENV WRANGLER_SEND_METRICS=false
# O workerd precisa dos certificados do sistema (a imagem slim não traz).
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates \
 && rm -rf /var/lib/apt/lists/*
RUN mkdir -p /app/backend /app/shared && chown -R node:node /app
USER node
WORKDIR /app/backend
COPY --chown=node:node backend/package.json backend/package-lock.json ./
RUN npm ci
COPY --chown=node:node shared/ /app/shared/
COPY --chown=node:node backend/ ./
EXPOSE 8787
CMD ["npm", "run", "dev"]
