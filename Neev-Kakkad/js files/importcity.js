
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";

dotenv.config();

async function importCity() {
  let db;

  try {
    const filePath = path.join("json files", "city.json");

    const jsonData = JSON.parse(
      await fs.readFile(filePath, "utf8")
    );

    if (
      jsonData.table !== "city" ||
      !Array.isArray(jsonData.rows)
    ) {
      throw new Error("Invalid city.json file");
    }

    const rows = jsonData.rows;

    if (rows.length === 0) {
      throw new Error("No city records found");
    }

    db = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.MYSQL_DB_NAME
    });

    await db.beginTransaction();

    const columns = [
      "name",
      "status",
      "createdon",
      "createdby",
      "modifiedon",
      "modifiedby"
    ];

    const sql = `
      INSERT INTO city (${columns.map(col => `\`${col}\``).join(", ")})
      VALUES (${columns.map(() => "?").join(", ")})
    `;

    for (const row of rows) {
      const values = columns.map(col => {
        if (col === "createdby" || col === "modifiedby") {
          return null;
        }
        return row[col] ?? null;
      });

      await db.execute(sql, values);
    }

    await db.commit();

    console.log("City data imported successfully!");
    console.log("Total records:", rows.length);

  } catch (error) {
    if (db) await db.rollback();
    console.log("Import Error:", error.message);
  } finally {
    if (db) await db.end();
  }
}

importCity();
