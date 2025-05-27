FROM amazoncorretto:11-alpine3.20 AS build
RUN apk add maven
COPY src /usr/src/app/src
COPY pom.xml /usr/src/app/pom.xml
RUN mvn -f /usr/src/app/pom.xml clean package

FROM amazoncorretto:11-alpine3.20 AS deploy
RUN apk add pandoc texlive texmf-dist-fontsrecommended texmf-dist-latexextra
COPY --from=build /usr/src/app/target /usr/src/app
ENV PORT=8888
EXPOSE 8888
CMD ["sh", "/usr/src/app/bin/simplewebapp"]