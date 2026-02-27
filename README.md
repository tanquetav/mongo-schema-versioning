#  Mongo DB schema evolution


## Estratégias para evolução de schema

- branch main, tag v1: aplicação inicial, com repository basico e anticorruption layer
- branch feat/migration, tag v2: aplicação com schema versioning, com repository aplicando a evolução de esquema
- branch feat/migrate-mongo, tag v3: setup do migrate-mongo, com a migração sendo realizada através de scripts up/down usando aggragate framework
