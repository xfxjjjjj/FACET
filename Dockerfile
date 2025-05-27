FROM python:3.9-slim

WORKDIR /app

# Create a simple Flask app
RUN echo 'from flask import Flask\n\
app = Flask(__name__)\n\
\n\
@app.route("/")\n\
def hello():\n\
    return "Hello from Tsuru! Deployment successful 🎉"\n\
\n\
@app.route("/health")\n\
def health():\n\
    return {"status": "healthy", "message": "App is running"}\n\
\n\
if __name__ == "__main__":\n\
    app.run(host="0.0.0.0", port=8000)' > app.py

# Install Flask
RUN pip install flask

# Ask tsuru to open port 8000
ENV PORT=8000

# Expose the port
EXPOSE 8000

# Run the app
CMD ["python", "app.py"]