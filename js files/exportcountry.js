
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";

dotenv.config({ path: "../.env" });

async function exportCountry() {
  let db;

  try {
    db = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.MYSQL_DB_NAME
    });

    // Fetch all required columns except id
    const [rows] = await db.execute(`
      SELECT
        name,
        active,
        createdon,
        createdby,
        modifiedon,
        modifiedby
      FROM country
    `);

    // Current date and time when JSON is created
    const now = new Date();

    const createdOnTime =
      now.getFullYear() + "-" +
      String(now.getMonth() + 1).padStart(2, "0") + "-" +
      String(now.getDate()).padStart(2, "0") + " " +
      String(now.getHours()).padStart(2, "0") + ":" +
      String(now.getMinutes()).padStart(2, "0") + ":" +
      String(now.getSeconds()).padStart(2, "0");

    // Modify records before exporting
    const updatedRows = rows.map(row => ({
      ...row,
      createdby: null,
      modifiedby: null,
      createdon: createdOnTime
    }));

    const jsonData = {
      table: "country",
      rows: updatedRows
    };

    const filePath = path.join(
      "..",
      "json files",
      "country.json"
    );

    await fs.writeFile(
      filePath,
      JSON.stringify(jsonData, null, 2),
      "utf8"
    );

    console.log("Country JSON created successfully!");
    console.log("Total records:", updatedRows.length);
    console.log("JSON creation date:", createdOnTime);

  } catch (error) {
    console.log("Export Error:", error.message);
  } finally {
    if (db) await db.end();
  }
}

exportCountry();
