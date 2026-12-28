
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";

dotenv.config({ path: "../.env" });

async function exportCompany() {
  let db;

  try {
    db = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.MYSQL_DB_NAME
    });

    // Fetch all required columns except id and API token
    const [rows] = await db.execute(`
      SELECT
        companyname,
        parentcompanyid,
        alias,
        address1,
        address2,
        address3,
        country,
        state,
        city,
        pincode,
        email,
        website,
        phone,
        tollfreeno,
        vatcomparasionstate,
        gstno,
        cinno,
        latitude,
        longitude,
        reportingyear,
        panno,
        companyshortname,
        msmeno,
        corporatecurrency,
        currency,
        companylogopath,
        createdon,
        createdby,
        modifiedon,
        modifiedby,
        termsconditions
      FROM company
    `);

    // Current date and time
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
      table: "company",
      rows: updatedRows
    };

    const filePath = path.join(
      "..",
      "json files",
      "company.json"
    );

    await fs.writeFile(
      filePath,
      JSON.stringify(jsonData, null, 2),
      "utf8"
    );

    console.log("Company JSON created successfully!");
    console.log("Total records:", updatedRows.length);
    console.log("JSON creation date:", createdOnTime);

  } catch (error) {
    console.log("Export Error:", error.message);
  } finally {
    if (db) await db.end();
  }
}

exportCompany();
