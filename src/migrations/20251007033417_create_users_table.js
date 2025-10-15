const { DBTables } = require('@/shared/interfaces/entities/enums/DBTables');

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable(DBTables.USERS, function(table) {
    table.string('uuid').primary();
    table.string('email').unique().notNullable();
    table.string('name').notNullable();
    table.string('phone').notNullable();
    table.string('customerId').nullable();
    table.boolean('hasCard').defaultTo(false);
    table.timestamp('createdAt').defaultTo(knex.fn.now());
  }, {
    timestamps: true,
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable(DBTables.USERS);
};
