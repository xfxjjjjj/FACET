FROM alpine:3.21
RUN apk add curl
RUN curl -fsSL "https://tsuru.io/get" | sh
RUN tsuru target add impaas https://impaas.uk -s