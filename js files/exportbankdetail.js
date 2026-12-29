
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";

dotenv.config();

async function exportBankDetail() {
  let db;

  try {
    db = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.MYSQL_DB_NAME
    });

    // Fetch all columns except id
    const [rows] = await db.execute(`
      SELECT
        bankdetail.bankname,
        bankdetail.branchname,
        bankdetail.ifsccode,
        bankdetail.accountno,
        bankdetail.swiftcode,
        bankdetail.companyid,
        company.companyname
      FROM bankdetail
      LEFT JOIN company
        ON bankdetail.companyid = company.id
    `);

    const jsonData = {
      table: "bankdetail",
      rows: rows
    };

    const filePath = path.join(
      "json files",
      "bankdetail.json"
    );

    await fs.writeFile(
      filePath,
      JSON.stringify(jsonData, null, 2),
      "utf8"
    );

    console.log("Bank Detail JSON created successfully!");
    console.log("Total records:", rows.length);

  } catch (error) {
    console.log("Export Error:", error.message);
  } finally {
    if (db) await db.end();
  }
}

exportBankDetail();
