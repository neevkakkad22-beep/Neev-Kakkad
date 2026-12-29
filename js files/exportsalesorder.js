
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";

dotenv.config();

async function exportSalesOrder() {
  let db;

  try {
    db = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.MYSQL_DB_NAME
    });

    // Fetch all columns including old id
    const [rows] = await db.execute(`
      SELECT
        id AS oldid,
        ordernumber,
        quotationid,
        dealid,
        customerid,
        accountid,
        orderdate,
        expecteddeliverydate,
        status,
        paymentstatus,
        subtotal,
        totaldiscount,
        totaltax,
        grandtotal,
        notes,
        CustomFields,
        createdon,
        createdby,
        modifiedon,
        modifiedby,
        salespersonid,
        isdeleted,
        approvedsignature,
        authorisedsignature
      FROM salesorder
    `);

    // Get current date and time
    const now = new Date();

    const createdOnTime =
      now.getFullYear() + "-" +
      String(now.getMonth() + 1).padStart(2, "0") + "-" +
      String(now.getDate()).padStart(2, "0") + " " +
      String(now.getHours()).padStart(2, "0") + ":" +
      String(now.getMinutes()).padStart(2, "0") + ":" +
      String(now.getSeconds()).padStart(2, "0");

    // Update records before export
    const updatedRows = rows.map(row => ({
      ...row,
      createdby: null,
      modifiedby: null,
      createdon: createdOnTime
    }));

    const jsonData = {
      table: "salesorder",
      rows: updatedRows
    };

    const filePath = path.join(
      "json files",
      "salesorder.json"
    );

    await fs.writeFile(
      filePath,
      JSON.stringify(jsonData, null, 2),
      "utf8"
    );

    console.log("Sales Order JSON created successfully!");
    console.log("Total records:", updatedRows.length);
    console.log("JSON creation date:", createdOnTime);

  } catch (error) {
    console.log("Export Error:", error.message);
  } finally {
    if (db) await db.end();
  }
}

exportSalesOrder();
