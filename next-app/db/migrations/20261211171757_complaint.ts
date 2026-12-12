import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
    return knex.schema.createTable('Complaint', (table) => {
        table.increments('id').primary();
        table.string('comp-code').notNullable();
        table.string('catagory').notNullable();
        table.text('description').notNullable();
        table.string('status').notNullable().defaultTo('pending');
        table.timestamps(true, true);
    })
}


export async function down(knex: Knex): Promise<void> {
    return knex.schema.dropTable('Complaint');
}

