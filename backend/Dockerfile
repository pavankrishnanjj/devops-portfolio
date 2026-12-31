FROM python:3.13-slim

WORKDIR /app

# Install packages first so this layer is reused when only the code changes
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY *.py ./

# Run as a normal user, not root. /data holds the SQLite file.
RUN useradd --create-home appuser && mkdir /data && chown appuser /data
USER appuser

ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION PORT=5000 DATABASE_PATH=/data/messages.db

EXPOSE 5000
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s \
  CMD python -c "import os,urllib.request as u; u.urlopen(f'http://localhost:{os.environ[\"PORT\"]}/api/health')"

CMD ["sh", "-c", "exec gunicorn --workers 2 --bind 0.0.0.0:$PORT --access-logfile - app:app"]
