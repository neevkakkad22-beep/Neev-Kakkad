
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";

dotenv.config({ path: "../.env" });

async function importOption() {
  let db;

  try {
    // Read JSON file
    const filePath = path.join(
  "..",
  "json files",
  "option.json"
);

    const jsonData = JSON.parse(
      await fs.readFile(filePath, "utf8")
    );

    // Validate JSON
    if (
      jsonData.table !== "option" ||
      !Array.isArray(jsonData.rows)
    ) {
      throw new Error("Invalid option.json file");
    }

    const rows = jsonData.rows;

    if (rows.length === 0) {
      throw new Error("No option records found");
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
      "categorycode",
      "code",
      "displayname",
      "sortorder",
      "isactive",
      "isdefault",
      "description",
      "metadata",
      "createdby",
      "createdon",
      "modifiedby",
      "modifiedon"
    ];

    const columnNames = columns
      .map(column => `\`${column}\``)
      .join(", ");

    const placeholders = columns
      .map(() => "?")
      .join(", ");

    const sql = `
      INSERT INTO \`option\` (${columnNames})
      VALUES (${placeholders})
    `;

    // Insert all JSON records
    for (const row of rows) {

      if (
  row.categorycode == null ||
  row.code == null ||
  row.displayname == null
) {
  console.log("Invalid row found:", row);
  throw new Error("Required option data is missing");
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

    console.log("Option data imported successfully!");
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

importOption();
