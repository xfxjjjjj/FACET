FROM httpd:2.4 AS deploy
#RUN apk add pandoc texlive texmf-dist-fontsrecommended texmf-dist-latexextra
COPY src/ /usr/local/apache2/htdocs/
#ENV PORT=8888
#EXPOSE 8888
#CMD ["php", "/usr/backend/master.php"]