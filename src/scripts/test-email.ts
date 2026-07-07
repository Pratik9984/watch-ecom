import { sendOrderConfirmationEmail } from "../lib/email";

async function main() {
  console.log("🧪 Testing email generation and console logging...");
  const order = {
    id: "ord_test12345",
    items: [
      {
        productId: "prod_whey1",
        sku: "WHEY-CHOC-2KG",
        name: "100% Whey Protein Gold Standard",
        image: "",
        flavor: "Double Rich Chocolate",
        size: "2 kg",
        price: 3499,
        qty: 2,
      },
      {
        productId: "prod_creatine1",
        sku: "CREATINE-UNFL-250G",
        name: "Micronized Creatine Powder",
        image: "",
        flavor: "Unflavored",
        size: "250 g",
        price: 999,
        qty: 1,
      }
    ],
    address: {
      fullName: "Jane Doe",
      phone: "+91 98765 43210",
      line1: "Flat 405, Sapphire Heights, Sector 56",
      line2: "Near Sports Club",
      landmark: "Opposite Grand Mall",
      city: "Gurugram",
      state: "Haryana",
      pincode: "122011",
      email: "jane.doe@example.com",
    },
    subtotal: 7997,
    shippingFee: 0,
    total: 7997,
    paymentId: "pay_test_payment123",
    createdAt: new Date().toISOString(),
  };

  await sendOrderConfirmationEmail({
    to: "jane.doe@example.com",
    order,
  });

  console.log("✅ Email verification test finished successfully!");
}

main().catch((err) => {
  console.error("❌ Email verification test failed:", err);
});
