# Module docstring: explains what this file is for and that secrets never go here
"""The settings of ledger, read from environment variables.

Each setting has a default for development on your laptop, so that `uv run ledger`
and `uv run fastapi dev` work without setting anything. Docker Compose and the
cloud give the environment variables other values. Secrets, such as the
password of the database, are never written here: they only come from the
environment.
"""

import os  # gives Python access to the computer's environment variables

# Where the data is: a SQLite file by default, PostgreSQL in Docker Compose.
# Use DATABASE_URL if it's set, otherwise the local SQLite file.
DATABASE_URL = os.environ.get("DATABASE_URL", "sqlite:///ledger.db")

# The origins of the web pages that may call the API from a browser, as a list,
# read from the environment variable CORS_ORIGINS, where they are separated by
# commas. By default, the two origins of the page in development.
# Read the allowed page addresses from CORS_ORIGINS (comma-separated), defaulting to the two dev addresses.
CORS_ORIGINS = os.environ.get(
    "CORS_ORIGINS", "http://localhost:5500,http://127.0.0.1:5500"
).split(",")
