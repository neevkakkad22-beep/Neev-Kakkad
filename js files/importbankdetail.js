
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";

dotenv.config();

async function importBankDetail() {
  let db;

  try {
    // Read bankdetail.json file
    const filePath = path.join(
      "json files",
      "bankdetail.json"
    );

    const jsonData = JSON.parse(
      await fs.readFile(filePath, "utf8")
    );

    // Validate JSON file
    if (
      jsonData.table !== "bankdetail" ||
      !Array.isArray(jsonData.rows)
    ) {
      throw new Error("Invalid bankdetail.json file");
    }

    const rows = jsonData.rows;

    if (rows.length === 0) {
      throw new Error("No bank detail records found");
    }

    // Database connection
    db = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.MYSQL_DB_NAME
    });

    await db.beginTransaction();

    const columns = [
      "bankname",
      "branchname",
      "ifsccode",
      "accountno",
      "swiftcode",
      "companyid"
    ];

    const sql = `
      INSERT INTO bankdetail (
        ${columns.map(col => `\`${col}\``).join(", ")}
      )
      VALUES (${columns.map(() => "?").join(", ")})
    `;

    // Insert all records
    for (const row of rows) {

      let newCompanyId = null;

      // Find new company ID using company name
      if (row.companyid != null) {

        if (!row.companyname) {
          throw new Error("Company name is missing for bank detail");
        }

        const [companies] = await db.execute(
          "SELECT id FROM company WHERE companyname = ?",
          [row.companyname]
        );

        if (companies.length === 0) {
          throw new Error(
            `Company not found: ${row.companyname}`
          );
        }

        if (companies.length > 1) {
          throw new Error(
            `Duplicate company name found: ${row.companyname}`
          );
        }

        newCompanyId = companies[0].id;
      }

      const values = [
        row.bankname ?? null,
        row.branchname ?? null,
        row.ifsccode ?? null,
        row.accountno ?? null,
        row.swiftcode ?? null,
        newCompanyId
      ];

      await db.execute(sql, values);
    }

    await db.commit();

    console.log("Bank Detail data imported successfully!");
    console.log("Total records imported:", rows.length);

  } catch (error) {
    if (db) await db.rollback();

    console.log("Import Error:", error.message);

  } finally {
    if (db) await db.end();
  }
}

importBankDetail();
