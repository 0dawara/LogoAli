FROM node:22-bookworm-slim
RUN mkdir -p /app/frontend /app/shared && chown -R node:node /app
USER node
WORKDIR /app/frontend
COPY --chown=node:node frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY --chown=node:node shared/ /app/shared/
COPY --chown=node:node frontend/ ./
EXPOSE 5173
CMD ["npm", "run", "dev"]
