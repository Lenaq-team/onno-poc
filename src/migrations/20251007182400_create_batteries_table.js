const { DBTables } = require('@/shared/interfaces/entities/enums/DBTables');
const { BatteryStatus } = require('@/shared/interfaces/entities/enums/BatteryStatus');
/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable(DBTables.BATTERIES, function(table) {
    table.string('uuid').primary();
    table.string('name').notNullable();
    table.string('status').notNullable().defaultTo(BatteryStatus.AVAILABLE);
    table.float('value').notNullable();
  }, {
    timestamps: true,
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable(DBTables.BATTERIES);
};
