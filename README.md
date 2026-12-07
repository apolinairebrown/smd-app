# smd-app: a personal finance ledger

## Project overview

smd-app is a small ledger app that keeps track of bank accounts and the money moving in and out of them. I built it step by step for my Software Development class at IE University. It started as a command-line tool that read a CSV file. Then it got a database, then a web API, and now a dashboard you open in the browser. Each stage was added on its own branch and merged with a pull request, so the history shows how the app grew.

## The ledger core

The heart of the project is the Python package in `src/ledger`. It holds the data model and the rules, and everything else is just a different way of talking to it. A transaction is one movement of money in one account, with a date, an account, a description, a category and an amount. Negative amounts are money going out. The package is split into small files, each with one job. `models.py` describes a transaction, `db.py` and `storage.py` save transactions in a SQLite database with SQLAlchemy, `reports.py` works out balances, spending by category and the net change per month, and `cli.py` is the command line, with commands like `balance`, `spending`, `months`, `import` and `add`. Amounts are kept as exact decimals, never floats, so money never gets rounding errors.

## The API

`src/ledger/api.py` is a web API built with FastAPI. It lets other programs, like a web page, use the ledger over HTTP. Think of it like a restaurant: the API is the menu, and the API server is the waiter and kitchen that take an order and bring back the answer. Every address starts with `/api`. `GET /api/accounts` returns each account's balance. `GET /api/transactions` lists the transactions, and `GET /api/transactions/{id}` fetches one. `POST /api/transactions` creates a new one, and `DELETE /api/transactions/{id}` removes one. `GET /api/reports/spending` and `GET /api/reports/months` return the reports. The rules live here: if you send an account that doesn't exist, or an amount with too many decimals, the API refuses and explains why in a field called `detail`.

The API also has CORS turned on. A browser normally blocks a page from reading answers from a different address, and our page runs on port 5500 while the API runs on port 8000. CORS is the API saying "this page is allowed." It only allows `http://localhost:5500` and `http://127.0.0.1:5500`, for GET, POST and DELETE, never every website.

A note on style: the project uses Ruff to check the code. I turned off one Ruff rule, E501 (line too long), because I write a short presenter note beside every line of code to explain what it does, and those notes make lines longer than 88 characters. Every other Ruff rule still applies.

## The frontend dashboard

The `frontend` folder holds a plain web page made of `index.html`, `style.css` and `app.js`, with no framework. `config.js` is the one place that says where the API is. A simple file server hands these files to the browser on port 5500. When the page opens, it calls the API on port 8000 and shows the balance of each account, checking and savings, plus a table of every transaction. You can add a transaction with the form, which sends a POST, and delete one with its button, which sends a DELETE. When the API refuses something, the page shows the API's own reason in red, so the rules stay in one place: the API decides and the page just shows it. Data is always put on the page as text, never as HTML, so nothing typed into a description can run as code.

## How to run it

You need two terminals, both opened in the `smd-app` folder, because two programs run at the same time.

In the first terminal, start the API:

```
uv run fastapi dev src/ledger/api.py
```

In the second terminal, start the page server:

```
uv run python -m http.server 5500 --directory frontend
```

Then open http://localhost:5500 in your browser to see the dashboard. You can also visit http://localhost:8000/docs, which is the API's built-in test page where you can try every endpoint, or http://localhost:8000/api/accounts, which shows the balances as raw JSON. "localhost" means this computer only, so nobody else can open these addresses. Press Ctrl+C in each terminal to stop the servers.

## Testing

The tests use pytest and run with `uv run pytest`. There are 20 tests in all. The storage tests check that transactions are saved and read back correctly, the report tests check the balance, spending and monthly math, and the API tests check every endpoint, including the errors. Three of the API tests are for CORS. They pretend to be a browser and check that our page is allowed, that some other website is not, and that the "am I allowed?" check the browser sends before a POST, called a preflight, gets a yes. GitHub runs the tests and Ruff on every pull request, so nothing gets merged unless the check is green.

## Project history

The project grew one pull request at a time. PR #2 split the ledger into a proper package and set up Ruff. PR #3 moved the data from a CSV file into a SQLite database. PR #4 added the FastAPI web API. PR #5 added the tests and continuous integration on GitHub. PR #6 added the frontend dashboard, with balances, the transactions table, the add and delete actions, the API's error messages, and the CORS settings with their tests.

## Author

apolinairebrown
````

PR #6 is still open, not merged, so if you add this README before merging, it's fine for it to describe #6. You could also put the README on its own small branch after the merge.
