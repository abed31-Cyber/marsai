FROM node:20-alpine AS base

WORKDIR /app/front

COPY package*.json ./
RUN npm ci --include=dev --no-audit --no-fund

FROM base AS dev

COPY . ./

EXPOSE 5173

CMD ["npm", "run", "host:i18n"]

FROM base AS build

ARG VITE_API_TARGET=/api
ARG VITE_GOOGLE_CLIENT_ID=
ENV VITE_API_TARGET=${VITE_API_TARGET}
ENV VITE_GOOGLE_CLIENT_ID=${VITE_GOOGLE_CLIENT_ID}

COPY . ./
RUN npm run build

FROM nginx:1.27-alpine AS prod

COPY --from=build /app/front/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
