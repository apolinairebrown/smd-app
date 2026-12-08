# The image of the API: Python 3.14 and uv, the locked dependencies, the code of ledger.
# Start from an official image that already has Python 3.14 and uv, at a fixed version.
FROM ghcr.io/astral-sh/uv:0.12.9-python3.14-trixie-slim

# Make /app the folder where everything below happens inside the image.
WORKDIR /app

# Copy the packages from uv's cache instead of linking them, compile the code once,
# and print the logs as soon as they are written.
ENV UV_LINK_MODE=copy \
    UV_COMPILE_BYTECODE=1 \
    PYTHONUNBUFFERED=1

# The dependencies first, in a layer of their own, rebuilt only when they change.
# Copy just the two files that list the dependencies and their exact versions.
COPY pyproject.toml uv.lock ./
# Install only the locked dependencies: exactly as locked, no dev tools, not our own project yet.
RUN uv sync --frozen --no-dev --no-install-project

# Then the code, which changes more often.
# Copy the README, because pyproject.toml points to it.
COPY README.md ./
# Copy our Python code into the image.
COPY src/ src/
# Install the ledger project itself, exactly as locked, without dev tools like pytest.
RUN uv sync --frozen --no-dev

# The programs of the virtual environment (fastapi, ledger) without `uv run`.
ENV PATH="/app/.venv/bin:$PATH"

# Run as a user without privileges, not as root.
# Create a plain system user called ledger.
RUN useradd --system --no-create-home ledger
# Switch to that user so the app can't change the system if it's ever attacked.
USER ledger

# Note that the API listens on port 8000.
EXPOSE 8000
# The command that starts the API in production mode when a container starts.
CMD ["fastapi", "run", "src/ledger/api.py", "--port", "8000"]
