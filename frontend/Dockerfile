FROM node:18

WORKDIR /app

COPY package.json .

RUN npm install -g serve
RUN npm install

COPY . .

CMD ["npm","start"]