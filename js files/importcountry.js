
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";

dotenv.config({ path: "../.env" });

async function importCountry() {
  let db;

  try {
    // Read JSON file
    const filePath = path.join(
      "..",
      "json files",
      "country.json"
    );

    const jsonData = JSON.parse(
      await fs.readFile(filePath, "utf8")
    );

    // Validate JSON
    if (
      jsonData.table !== "country" ||
      !Array.isArray(jsonData.rows)
    ) {
      throw new Error("Invalid country.json file");
    }

    const rows = jsonData.rows;

    if (rows.length === 0) {
      throw new Error("No country records found");
    }

    // Connect to database
    db = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.MYSQL_DB_NAME
    });

    // Start transaction
    await db.beginTransaction();

    // Columns to insert (id excluded)
    const columns = [
      "name",
      "active",
      "createdon",
      "createdby",
      "modifiedon",
      "modifiedby"
    ];

    const columnNames = columns
      .map(column => `\`${column}\``)
      .join(", ");

    const placeholders = columns
      .map(() => "?")
      .join(", ");

    const sql = `
      INSERT INTO country (${columnNames})
      VALUES (${placeholders})
    `;

    // Insert all JSON records
    for (const row of rows) {

      if (row.name == null || row.name === "") {
        console.log("Invalid row found:", row);
        throw new Error("Required country data is missing");
      }

      const values = columns.map(column => {
        if (
          column === "createdby" ||
          column === "modifiedby"
        ) {
          return null;
        }

        return row[column] ?? null;
      });

      await db.execute(sql, values);
    }

    // Commit transaction
    await db.commit();

    console.log("Country data imported successfully!");
    console.log("Total records imported:", rows.length);

  } catch (error) {

    if (db) {
      await db.rollback();
    }

    console.log("Import Error:", error.message);

  } finally {

    if (db) {
      await db.end();
    }

  }
}

importCountry();
