FROM node:lts-alpine AS production

WORKDIR /app

COPY package*.json ./

RUN apk add --no-cache ghostscript graphicsmagick

RUN npm install -g npm@10.8.1
RUN npm install --legacy-peer-deps
RUN npm i @nestjs/cli --legacy-peer-deps
COPY . .



RUN npm run build
CMD ["sh", "-c", "cat .env && node dist/src/main"]
EXPOSE 4000
