FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-fund --no-audit && mkdir .state dist && chown node:node .state dist
COPY *.mjs *.jsx *.css LICENSE ./
COPY site ./site
ENV RADAR_CONTAINER=1
USER node
EXPOSE 4173
CMD ["node","--env-file-if-exists=.env","serve.mjs"]
