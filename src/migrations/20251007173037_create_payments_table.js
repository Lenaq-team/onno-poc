const { DBTables } = require('@/shared/interfaces/entities/enums/DBTables');
/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable(DBTables.PAYMENTS, function(table) {
    table.string('uuid').primary();
    table.string('userId').notNullable().references('uuid').inTable(DBTables.USERS).onDelete('CASCADE');
    table.string('customerId').notNullable();
    table.string('cardId');
    table.string('token');
    table.string('id').notNullable();
    table.string('status').notNullable();
    table.string('statusDetail').notNullable();
    table.float('transactionAmount').notNullable();
    table.string('description').notNullable();
    table.integer('daysOverdue').nullable();
    table.string('email').notNullable();
  }, {
    timestamps: true,
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable(DBTables.PAYMENTS);
};
