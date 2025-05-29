FROM python:3.9-alpine

# Install Flask
RUN pip install flask

RUN apk add ruby ruby-dev build-base
RUN gem install jekyll bundler

WORKDIR /app/jekyll
COPY ./src/jekyll .
RUN bundle install

# Ask tsuru to open port 8000
ENV PORT=8000

# Expose the port
EXPOSE 8000



# Create a simple Flask app and Run the app
WORKDIR /app
COPY ./example_persistent_storage /csv-storage
COPY ./src .
CMD ["python", "app.py"]