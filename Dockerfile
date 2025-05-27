FROM php:8.2-apache AS deploy
#RUN apk add pandoc texlive texmf-dist-fontsrecommended texmf-dist-latexextra
COPY src/ /var/www/html/
ENV PORT=8888
EXPOSE 8888
#CMD ["php", "/usr/backend/master.php"]