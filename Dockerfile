FROM node:20-alpine as build

WORKDIR /app/consular

COPY . /app/consular

RUN npm install

RUN npm run build

FROM nginx:1.17.1-alpine

COPY --from=build /app/consular/dist/consular/browser /usr/share/nginx/html

COPY ./nginx/nginx.conf  /etc/nginx/conf.d/default.conf

EXPOSE 80
