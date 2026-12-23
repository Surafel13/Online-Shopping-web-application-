FROM node:22 AS base
WORKDIR /usr/local/app

################ CLIENT STAGES ################

FROM base AS client-base

COPY client/package.json client/package-lock.json ./
COPY .npmrc ./

RUN npm ci

# Copy the complete client source and configuration
COPY client/ ./

################ CLIENT DEVELOPMENT ################

FROM client-base AS client-dev

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]


################ CLIENT PRODUCTION BUILD ################

FROM client-base AS client-build

RUN npm run build


################ BACKEND STAGES ################

FROM base AS server-base

COPY server/package.json server/package-lock.json ./
COPY .npmrc ./

RUN npm ci

COPY server/src ./src
COPY server/package.json ./


################ BACKEND DEVELOPMENT ################

FROM server-base AS server-dev

EXPOSE 7000

CMD ["npm", "run", "dev"]


################ BACKEND PRODUCTION ################

FROM server-base AS server-production

ENV NODE_ENV=production

EXPOSE 7000

CMD ["npm", "start"]
