import pool from "./src/config/db";
import saleService from "./src/services/sale.service";

async function test() {
  try {
    const data = {
      store_id: "c20cf67a-dc47-49f3-a65c-619f72b64010",
      sale_number: "SALE-" + Date.now(),
      payment_method: "UPI",
      notes: "Test Sale",
      items: [
        {
          product_id: "7820a45e-49b8-4c12-87f5-a7c3fb3c6395",
          quantity: 1
        }
      ]
    };
    
    console.log("Calling createSale...");
    const result = await saleService.createSale(data);
    console.log("Success:", result);
  } catch (e) {
    console.error("Error caught:", e);
  } finally {
    await pool.end();
  }
}
test();
