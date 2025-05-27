FROM php:8.2-cli AS deploy
RUN apk add pandoc texlive texmf-dist-fontsrecommended texmf-dist-latexextra
COPY --from=build /usr/src/app/target /usr/src/app
ENV PORT=8888
EXPOSE 8888
CMD ["sh", "/usr/src/app/bin/simplewebapp"]