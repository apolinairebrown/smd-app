// The dashboard: asks the API for data and shows it on the page. // lab comment: what this file is
// API_BASE comes from config.js, which index.html loads first. // lab comment: where the address comes from

const message = document.querySelector("#message"); // grab the empty message paragraph
const accountsList = document.querySelector("#accounts"); // grab the empty balances list
const transactionsBody = document.querySelector("#transactions tbody"); // grab the empty table body
const form = document.querySelector("#new-transaction"); // grab the form

// Sends one request to the API and returns the JSON of its answer. // lab comment
// Throws an Error with a message for the user if there is no answer, or if // lab comment
// the answer has an error status (4xx or 5xx). // lab comment
async function callApi(path, options = {}) { // one helper every request goes through
  let response; // will hold the API's answer
  try { // try to reach the API
    response = await fetch(API_BASE + path, options); // send the request and wait for the answer
  } catch { // fetch only fails here if there's no answer at all
    throw new Error(`No answer from the API at ${API_BASE}: see the browser console`); // a clear message for the user
  } // end of the reach attempt
  if (!response.ok) { // the API answered, but with an error status like 404
    throw new Error(await errorMessage(response)); // turn it into an error with a readable message
  } // end of the error check
  if (response.status === 204) { // 204 = success with nothing to send back (after a delete)
    return null; // 204 No Content: there is no body to read
  } // end of the 204 check
  return response.json(); // read the answer's JSON and hand it back
} // end of callApi

// The message for an answer with an error status. // lab comment
async function errorMessage(response) { // builds the text for an error answer
  const status = `${response.status} ${response.statusText}`; // e.g. "404 Not Found"
  if (!response.headers.get("content-type")?.includes("application/json")) { // the answer isn't JSON
    return status; // no JSON body, for example a 500 error
  } // end of the JSON check
  const body = await response.json(); // read the error's JSON body
  if (typeof body.detail === "string") { // a 400 or 404: the reason is one sentence
    return `${status}: ${body.detail}`; // show the status, then the API's reason
  } // end of the one-sentence case
  const problems = body.detail.map((p) => `${p.loc.at(-1)}: ${p.msg}`); // a 422: turn each problem into "field: message"
  return `${status}: ${problems.join("; ")}`
  }; // show the status, then every problem joined with semicolons

// Shows a message above the dashboard; kind is "ok" or "error" (see style.css). // lab comment
function showMessage(text, kind) { // put a message at the top of the page
  message.textContent = text; // set the words, safely, as plain text
  message.className = kind; // color it green (ok) or red (error)
} // end of showMessage

async function loadAccounts() { // fill in the balances
  const accounts = await callApi("/accounts"); // ask the API for every account's balance
  accountsList.replaceChildren(); // empty the list
  for (const account of accounts) { // go through each account
    const item = document.createElement("li"); // make a new list item for this account
    item.textContent = `${account.name}: ${account.balance}`; // its text, e.g. "checking: 3349.10", set safely as plain text
    accountsList.append(item); // add the item to the balances list on the page
  } // end of the loop
} // end of loadAccounts

async function loadTransactions() { // fill in the table
  const transactions = await callApi("/transactions"); // ask the API for every transaction
  transactionsBody.replaceChildren(); // empty the table
  for (const t of transactions.reverse()) { // go through them newest first
    const row = document.createElement("tr"); // make a new table row
    for (const value of [t.id, t.date, t.account, t.description, t.category, t.amount]) { // each column's value
      const cell = document.createElement("td"); // make a cell
      cell.textContent = value; // put the value in as plain text, which is safe
      row.append(cell); // add the cell to the row
    } // end of the columns
    row.lastElementChild.className = "amount"; // right-align the amount cell

    const button = document.createElement("button"); // make a Delete button
    button.textContent = "Delete"; // label it
    button.addEventListener("click", () => deleteTransaction(t.id)); // clicking it deletes this transaction
    const cell = document.createElement("td"); // make a cell for the button
    cell.append(button); // put the button in the cell
    row.append(cell); // add that cell to the row

    transactionsBody.append(row); // add the finished row to the table
  } // end of the transactions loop
} // end of loadTransactions

async function refresh() { // reload everything on the page
  try { // try both loads
    await loadAccounts(); // load the balances
    await loadTransactions(); // then load the table
  } catch (error) { // if anything failed
    showMessage(error.message, "error"); // show the reason in red
  } // end of the try
} // end of refresh

async function deleteTransaction(id) { // delete one transaction
  try { // try the delete
    await callApi(`/transactions/${id}`, { method: "DELETE" }); // ask the API to delete it
    showMessage(`Deleted transaction ${id}`, "ok"); // say so in green
    await refresh(); // reload so it disappears from the page
  } catch (error) { // if the delete failed
    showMessage(error.message, "error"); // show why in red
  } // end of the try
} // end of deleteTransaction

form.addEventListener("submit", async (event) => { // run this when you press Add
  event.preventDefault(); // stay on this page: the code below sends the data
  const transaction = Object.fromEntries(new FormData(form)); // turn the form fields into an object
  try { // try to send it
    const created = await callApi("/transactions", { // send the new transaction to the API and wait for its answer
    method: "POST", // POST = "create something new"
    headers: { "Content-Type": "application/json" }, // tell the API the body is JSON
    body: JSON.stringify(transaction), // turn the form's object into JSON text to send
    }); // end of the request; the API's answer (with the new id) is saved in created
    showMessage(`Added transaction ${created.id}`, "ok"); // say it was added, in green
    form.reset(); // clear the form
    await refresh(); // reload to show the new transaction
  } catch (error) { // if sending failed
    showMessage(error.message, "error"); // show why in red
  } // end of the try
}); // end of the submit handler

refresh(); // load everything once when the page opens
