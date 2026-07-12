# IndexedDB Migrations

Dexie owns schema versioning. Version 1 creates the Milestone 1 stores. Future versions must add a new `version(n)` declaration and an explicit upgrade transform. Clearing or deleting the database is not an accepted migration strategy.
