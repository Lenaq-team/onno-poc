const { DBTables } = require('@/shared/interfaces/entities/enums/DBTables');
/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable(DBTables.RENTS, function(table) {
    table.uuid('uuid').primary();
    table.string('userId').notNullable();
    table.string('batteryUuid').notNullable();
    table.timestamp('startTime').notNullable();
    table.dateTime('endTime').nullable();
    table.string('status').notNullable();
    table.float('totalAmount').notNullable();
    table.string('paymentId').nullable();
  }, {
    timestamps: true,
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable(DBTables.RENTS);
};
