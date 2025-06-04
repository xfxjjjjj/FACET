FROM ruby:3.2-slim-bullseye

# Installing Python and flask
WORKDIR /app
RUN apt update
RUN apt install -y python3 pip python3-venv
RUN python3 -m venv /venv
ENV PATH="/venv/bin/:$PATH"
RUN pip3 install flask

# Install jekyll
RUN gem install jekyll bundler

WORKDIR /app/jekyll
COPY ./src/jekyll .
RUN bundle install

# Ask tsuru to open port 8000 and expose the port
ENV PORT=8000
EXPOSE 8000

# Create a simple Flask app and Run the app
WORKDIR /app
COPY ./src .
CMD ["/venv/bin/python", "app.py"]