const { DBTables } = require('@/shared/interfaces/entities/enums/DBTables');
const { BatteryStatus } = require('@/shared/interfaces/entities/enums/BatteryStatus');
const { v4: uuidv4 } = require('uuid');

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function(knex) {
  // Deletes ALL existing entries
  await knex(DBTables.BATTERIES).del();
  
  // Generate 30 mock battery records
  const batteries = [];
  const batteryConfigs = [
    { name: 'PowerCell Pro', value: 85500 },
    { name: 'EnergyMax Plus', value: 92750 },
    { name: 'VoltCore Ultra', value: 78250 },
    { name: 'BatteryBoost X1', value: 95000 },
    { name: 'PowerStream Elite', value: 88300 }
  ];

  for (let i = 0; i < 30; i++) {
    const config = batteryConfigs[i % batteryConfigs.length];
    batteries.push({
      uuid: uuidv4(),
      name: config.name,
      status: BatteryStatus.AVAILABLE,
      value: config.value
    });
  }

  // Inserts seed entries
  await knex(DBTables.BATTERIES).insert(batteries);
};
