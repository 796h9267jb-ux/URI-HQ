# Privacy Model

The public repository and compiled application contain only publish-safe structural seed data. The following are private by default and must be imported or created locally after launch: home-location details, housing details, accessibility information, grades, advisor communications, personal documents, submission files, and other sensitive student records.

The first-launch importer reads the selected knowledge-base file in the browser and writes it to IndexedDB as a `private_knowledge_base` record. It is not uploaded by the application.
