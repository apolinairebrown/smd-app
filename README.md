# smd-app
Personal finance ledger for the command line: balances, spending and monthly reports from a CSV file.
## Run it
    uv run ledger balance
    uv run ledger spending

## Run with Docker
Copy the example settings file to `.env` and choose your own password there.

    cp .env.example .env

Build the images and start the three services: the API on http://localhost:8000, PostgreSQL (db) on port 5432, and the web page (nginx) on http://localhost:8080.

    docker compose up --build

Load the CSV file into PostgreSQL. Replace `<password>` with the password from `.env`.

    DATABASE_URL=postgresql://ledger:<password>@localhost:5432/ledger uv run ledger import

Build the API image for linux/amd64, the processor most cloud servers use.

    docker buildx build --platform linux/amd64 -t ledger-api:amd64 .

Stop the application with `docker compose down`, which keeps the data in its volume; `docker compose down -v` deletes the data.

## Roadmap
- Monthly report of income and spending
- A database instead of a CSV file
- A web API and a dashboard

##Author
apolinairebrown
