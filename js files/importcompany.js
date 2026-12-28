
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";

dotenv.config({ path: "../.env" });

async function importCompany() {
  let db;

  try {
    // Read JSON file
    const filePath = path.join(
      "..",
      "json files",
      "company.json"
    );

    const jsonData = JSON.parse(
      await fs.readFile(filePath, "utf8")
    );

    // Validate JSON
    if (
      jsonData.table !== "company" ||
      !Array.isArray(jsonData.rows)
    ) {
      throw new Error("Invalid company.json file");
    }

    const rows = jsonData.rows;

    if (rows.length === 0) {
      throw new Error("No company records found");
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

    // Columns to insert (id and API token excluded)
    const columns = [
      "companyname",
      "parentcompanyid",
      "alias",
      "address1",
      "address2",
      "address3",
      "country",
      "state",
      "city",
      "pincode",
      "email",
      "website",
      "phone",
      "tollfreeno",
      "vatcomparasionstate",
      "gstno",
      "cinno",
      "latitude",
      "longitude",
      "reportingyear",
      "panno",
      "companyshortname",
      "msmeno",
      "corporatecurrency",
      "currency",
      "companylogopath",
      "createdon",
      "createdby",
      "modifiedon",
      "modifiedby",
      "termsconditions"
    ];

    const columnNames = columns
      .map(column => `\`${column}\``)
      .join(", ");

    const placeholders = columns
      .map(() => "?")
      .join(", ");

    const sql = `
      INSERT INTO company (${columnNames})
      VALUES (${placeholders})
    `;

    // Insert all JSON records
    for (const row of rows) {

      if (row.companyname == null || row.companyname === "") {
        console.log("Invalid row found:", row);
        throw new Error("Required company data is missing");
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

    console.log("Company data imported successfully!");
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

importCompany();
