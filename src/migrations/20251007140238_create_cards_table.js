const { DBTables } = require('@/shared/interfaces/entities/enums/DBTables');
/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable(DBTables.CARDS, function(table) {
    table.string('uuid').primary();
    table.string('userId').notNullable().references('uuid').inTable(DBTables.USERS).onDelete('CASCADE');
    table.string('cardId').notNullable();
    table.string('token');
    table.string('customerId').notNullable();
    table.string('lastFourDigits').notNullable();
    table.string('expirationMonth').notNullable();
    table.string('expirationYear').notNullable();
    table.string('paymentMethod').notNullable();
    table.string('cardholderName').notNullable();
    table.string('cardholderEmail').notNullable();
    table.string('identificationNumber').notNullable();
    table.string('identificationType').notNullable();
  }, {
    timestamps: true,
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable(DBTables.CARDS);
};
