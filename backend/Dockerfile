FROM python:3.13-slim

COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

WORKDIR /app

# Enable bytecode compilation
ENV UV_COMPILE_BYTECODE=1

# Copying pyproject.toml and uv.lock (if it exists)
COPY pyproject.toml* uv.lock* /app/

# Install dependencies
RUN if [ -f pyproject.toml ]; then uv sync --no-install-project; fi

# # Copy the rest of the application
# COPY . /app

# Expose the port
EXPOSE 8000

CMD ["uv", "run", "fastapi", "dev", "app/main.py", "--host", "0.0.0.0"]
