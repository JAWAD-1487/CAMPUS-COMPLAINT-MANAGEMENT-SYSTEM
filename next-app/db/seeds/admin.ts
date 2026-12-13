import type { Knex } from "knex";
import dotenv from 'dotenv';
dotenv.config();

export async function seed(knex: Knex): Promise<void> {
    // Deletes ALL existing entries
    await knex("admin").del();


    
    // Inserts seed entries
    await knex("admin").insert([
        { id: 1, username: process.env.ADMIN_USERNAME, password: process.env.ADMIN_HASH }
    ]);
};
