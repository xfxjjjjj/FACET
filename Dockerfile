FROM python:3.9-slim

WORKDIR /app

# Create a simple Flask app
COPY ./src/app.py ./app.py

# Install Flask
RUN pip install flask

# Ask tsuru to open port 8000
ENV PORT=8000

# Expose the port
EXPOSE 8000

# Run the app
CMD ["python", "app.py"]