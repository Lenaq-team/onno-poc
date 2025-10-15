import knex from 'knex';

const knexConfig = {
  client: 'sqlite3',
  connection: {
    filename: './database.sqlite'
  },
  migrations: {
    directory: './src/migrations'
  },
  seeds: {
    directory: './src/seeds'
  },
  useNullAsDefault: true
};

export const db = knex(knexConfig);
