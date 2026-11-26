# Library Management System

A full-stack library management web app built for the Advanced Database Management Systems module, using **MongoDB**, **Node.js** and **Express**.

## Features
- Browse and search books, borrow and return with live availability
- Add members with validation and duplicate-email protection
- Live dashboard (total books, available copies, active loans, members)
- Automatic audit log of every borrow/return

## MongoDB concepts demonstrated
| Concept | Implementation |
|---|---|
| Schema validation | `$jsonSchema` rules on `books` and `members` |
| Indexes | Unique indexes on `isbn` and `email`, compound index on `loans` |
| Transactions (ACID) | Borrow/return update stock and loans atomically |
| Views | `available_books`, `loan_details` ($lookup joins) |
| Triggers | Change Streams on `loans` write to `audit_log` |
| Stored procedure equivalents | Views, reusable JS functions, transactions |

MongoDB has no native triggers or stored procedures, so Change Streams, views and transactions are used as equivalents.

## Tech stack
MongoDB (single-node replica set), Node.js, Express, HTML/CSS/JavaScript

## Setup
1. Install MongoDB Community Server, mongosh and Node.js.
2. Start MongoDB as a replica set (required for transactions and change streams):
   ```
   mongod --replSet rs0 --dbpath C:\data\rs0 --port 27017
   ```
3. In mongosh, run `rs.initiate()` once.
4. Create the database: in mongosh, `load("setup.js")`
5. Install dependencies: `npm install`
6. Run the app (two terminals):
   ```
   node server.js
   node trigger.js
   ```
7. Open http://localhost:3000

## Screenshots
Add screenshots here.

## Author
Sathmira Jayawardhana