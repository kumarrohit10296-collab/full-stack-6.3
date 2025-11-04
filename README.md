# Nimbus Account Transfer System (No DB Transactions)

## Overview
This Express + Mongoose project simulates an account transfer system without using MongoDB transactions. It demonstrates logical validation (existence checks and balance checks) before performing sequential updates that move funds from one account to another.

## Endpoints
- `POST /create-users` - create users in bulk. Body: { users: [{ name, balance }, ...] }
- `GET /users` - list all users
- `POST /transfer` - transfer funds. Body: { fromUserId, toUserId, amount }

## Behavior
- Before updating balances, the API verifies that both accounts exist and that the sender has sufficient balance.
- Updates are performed in sequence (debit sender, then credit receiver). This intentionally avoids DB transactions to illustrate safe application-level checks and the potential for race conditions in concurrent scenarios.

## Install & Run
1. Ensure MongoDB is running locally, or set `MONGO_URI` to your MongoDB connection string.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```

## Example usage (curl)
1. Create two users (Alice and Bob):
   ```bash
   curl -X POST -H "Content-Type: application/json" -d '{ "users": [{"name":"Alice","balance":1000},{"name":"Bob","balance":500}] }' http://localhost:3000/create-users
   ```
2. Note the returned `_id` values for the users. Use them in transfer:
   ```bash
   curl -X POST -H "Content-Type: application/json" -d '{ "fromUserId":"<ALICE_ID>","toUserId":"<BOB_ID>","amount":150 }' http://localhost:3000/transfer
   ```
3. If sender has insufficient funds, you'll receive `400 Bad Request` with message `Insufficient balance`.

## Notes
- This example uses Mongoose and requires a running MongoDB instance.
- For production systems, prefer database-level transactions for multi-document consistency (MongoDB transactions require replica set).
