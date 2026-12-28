
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";

dotenv.config();

async function importAccount() {
  let db;

  try {
    // Read account.json file
    const filePath = path.join("json files", "account.json");

    const jsonData = JSON.parse(
      await fs.readFile(filePath, "utf8")
    );

    // Validate JSON file
    if (
      jsonData.table !== "account" ||
      !Array.isArray(jsonData.rows)
    ) {
      throw new Error("Invalid account.json file");
    }

    const rows = jsonData.rows;

    if (rows.length === 0) {
      throw new Error("No account records found");
    }

    // Database connection
    db = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.MYSQL_DB_NAME
    });

    await db.beginTransaction();

    // ID excluded because it is AUTO_INCREMENT
    const columns = [
      "parentid",
      "name",
      "code",
      "tags",
      "type",
      "industry",
      "website",
      "phone",
      "email",
      "currency",
      "paymentterm",
      "creditlimit",
      "socialmedia",
      "description",
      "customdata",
      "createdon",
      "createdby",
      "modifiedon",
      "modifiedby",
      "status",
      "CustomFields",
      "refrence",
      "isdeleted",
      "termsconditions",
      "owner"
    ];

    const columnNames = columns
      .map(col => `\`${col}\``)
      .join(", ");

    const placeholders = columns
      .map(() => "?")
      .join(", ");

    const sql = `
      INSERT INTO account (${columnNames})
      VALUES (${placeholders})
    `;

    // Insert all records
    for (const row of rows) {

      if (row.name == null || row.name === "") {
        throw new Error("Required account name is missing");
      }

      const values = columns.map(col => {
        if (
          col === "createdby" ||
          col === "modifiedby"
        ) {
          return null;
        }

        return row[col] ?? null;
      });

      await db.execute(sql, values);
    }

    await db.commit();

    console.log("Account data imported successfully!");
    console.log("Total records imported:", rows.length);

  } catch (error) {
    if (db) await db.rollback();

    console.log("Import Error:", error.message);

  } finally {
    if (db) await db.end();
  }
}

importAccount();
