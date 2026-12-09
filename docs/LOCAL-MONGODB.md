# Local MongoDB checkout setup

Checkout needs MongoDB transactions. A standalone MongoDB server cannot provide them.

## Current development setup

- Database: `airwell`, on `127.0.0.1:27017`.
- Windows service: `MongoDB`.
- Single-node replica set: `rs0`.
- Network binding remains loopback-only. Do not expose this unauthenticated development database to the internet.
- The existing database files and application records are preserved.

## Setup scripts

`scripts/setup-local-mongodb.ps1` is specific to the installed MongoDB 9.0 Windows service. It requires administrator permission, backs up `mongod.cfg`, enables `rs0` and restarts the service. If the changed configuration prevents startup, it restores its configuration backup. It never edits database files.

`npm.cmd run setup:replica` initializes the local replica set if needed and waits for a writable primary. Running it again does not reset the replica set or delete application data.

The current setup has already been completed. Do not repeat the service configuration step unless troubleshooting.

## Test checkout

1. Add a published test product to the cart.
2. Confirm business settings are complete and checkout is enabled.
3. Submit an order using test customer details and cash on delivery.
4. Check the order reference, admin Orders list and remaining product stock.

For production, use an appropriately secured MongoDB deployment with authentication, backups and suitable redundancy. A single-node local replica set is only a development environment.
