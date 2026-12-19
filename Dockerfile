FROM node:22 AS base
WORKDIR /usr/local/app

################## CLIENT STAGES ##################

FROM base AS client-base
COPY client/package.json client/package-lock.json ./
COPY .npmrc .
RUN npm ci
COPY client/.eslintrc.cjs client/index.html client/vite.config.js ./
COPY client/public ./public
COPY client/src ./src

###################################################
# Stage: client-dev
###################################################
FROM client-base AS client-dev
CMD ["npm", "run", "dev"]

###################################################
# Stage: client-build
###################################################
FROM client-base AS client-build
RUN npm run build



################  BACKEND STAGES  #################


FROM base AS sqlite3-build
COPY server/package.json server/package-lock.json ./
COPY .npmrc .
RUN npm ci

###################################################
# Stage: server-base
###################################################
FROM base AS server-dev
COPY server/package.json server/package-lock.json ./
COPY .npmrc .
RUN npm ci
CMD ["npm", "run", "dev"]

