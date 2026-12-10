# Stub only — full Podman image comes in a later stage.
FROM docker.io/library/node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
# CMD will be defined when the runtime image is finalized.
