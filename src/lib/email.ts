import nodemailer from "nodemailer";

export interface SendEmailParams {
  to: string;
  order: {
    id: string;
    items: any[];
    address: any;
    subtotal: number;
    shippingFee: number;
    total: number;
    paymentId: string;
    createdAt: string;
  };
}

export async function sendOrderConfirmationEmail({ to, order }: SendEmailParams) {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || `"Protein Plus" <noreply@yourdomain.com>`;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formattedDate = new Date(order.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const itemsHtml = order.items
    .map(
      (item) => `
      <tr style="border-bottom: 1px solid rgba(226, 224, 217, 0.15);">
        <td style="padding: 16px 0; vertical-align: top;">
          <div style="font-size: 14px; font-weight: 600; color: #e2e0d9;">${item.name}</div>
          <div style="font-size: 12px; color: #a6a39a; margin-top: 4px; font-family: 'JetBrains Mono', 'Courier New', monospace;">
            SKU: ${item.sku} | Flavor: ${item.flavor || "Default"} | Size: ${item.size || "Standard"}
          </div>
        </td>
        <td style="padding: 16px 0; text-align: center; vertical-align: top; color: #e2e0d9; font-size: 14px;">
          ${item.qty}
        </td>
        <td style="padding: 16px 0; text-align: right; vertical-align: top; color: #e2e0d9; font-size: 14px; font-family: 'JetBrains Mono', 'Courier New', monospace;">
          ${formatCurrency(item.price)}
        </td>
        <td style="padding: 16px 0; text-align: right; vertical-align: top; color: #e2e0d9; font-size: 14px; font-weight: 600; font-family: 'JetBrains Mono', 'Courier New', monospace;">
          ${formatCurrency(item.price * item.qty)}
        </td>
      </tr>
    `
    )
    .join("");

  const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Confirmation - ${order.id}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #16140f; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; color: #e2e0d9;">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #16140f; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #1e1b15; border: 1px solid rgba(226, 224, 217, 0.1); border-radius: 12px; padding: 40px; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
          <!-- Logo / Header -->
          <tr>
            <td align="center" style="padding-bottom: 30px; border-bottom: 1px solid rgba(226, 224, 217, 0.15);">
              <div style="font-size: 24px; font-weight: 800; letter-spacing: 0.15em; text-transform: uppercase; color: #ffffff;">PROTEIN <span style="color: #d4af37;">PLUS</span></div>
              <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.25em; color: #a6a39a; margin-top: 4px;">Premium Supps & Nutrition</div>
            </td>
          </tr>
          
          <!-- Heading -->
          <tr>
            <td style="padding: 30px 0 10px 0;">
              <h2 style="font-size: 20px; font-weight: 700; margin: 0; color: #ffffff; text-align: center;">Order Confirmed</h2>
              <p style="font-size: 14px; line-height: 1.6; color: #a6a39a; text-align: center; margin: 10px 0 0 0;">
                Thank you for your purchase. We are preparing your order.
              </p>
            </td>
          </tr>

          <!-- Order Metadata -->
          <tr>
            <td style="padding: 20px 0;">
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: rgba(226, 224, 217, 0.03); border: 1px solid rgba(226, 224, 217, 0.08); border-radius: 8px; padding: 20px;">
                <tr>
                  <td style="width: 50%; font-size: 12px; color: #a6a39a; text-transform: uppercase; letter-spacing: 0.05em; padding-bottom: 8px;">Order ID</td>
                  <td style="width: 50%; font-size: 12px; color: #a6a39a; text-transform: uppercase; letter-spacing: 0.05em; padding-bottom: 8px; text-align: right;">Date</td>
                </tr>
                <tr>
                  <td style="font-size: 14px; font-weight: bold; color: #d4af37; font-family: 'JetBrains Mono', 'Courier New', monospace; padding-bottom: 16px;">${order.id}</td>
                  <td style="font-size: 14px; color: #e2e0d9; padding-bottom: 16px; text-align: right;">${formattedDate}</td>
                </tr>
                <tr>
                  <td style="width: 50%; font-size: 12px; color: #a6a39a; text-transform: uppercase; letter-spacing: 0.05em; padding-bottom: 8px;">Payment ID</td>
                  <td style="width: 50%; font-size: 12px; color: #a6a39a; text-transform: uppercase; letter-spacing: 0.05em; padding-bottom: 8px; text-align: right;">Status</td>
                </tr>
                <tr>
                  <td style="font-size: 14px; color: #e2e0d9; font-family: 'JetBrains Mono', 'Courier New', monospace;">${order.paymentId}</td>
                  <td style="font-size: 14px; font-weight: 700; color: #4ade80; text-align: right; text-transform: uppercase; letter-spacing: 0.05em;">Paid</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Items Table -->
          <tr>
            <td style="padding: 20px 0;">
              <table border="0" cellpadding="0" cellspacing="0" width="100%">
                <thead>
                  <tr style="border-bottom: 2px solid rgba(226, 224, 217, 0.15);">
                    <th align="left" style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #a6a39a; padding-bottom: 12px;">Product</th>
                    <th align="center" style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #a6a39a; padding-bottom: 12px; width: 60px;">Qty</th>
                    <th align="right" style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #a6a39a; padding-bottom: 12px; width: 80px;">Price</th>
                    <th align="right" style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #a6a39a; padding-bottom: 12px; width: 90px;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
              </table>
            </td>
          </tr>

          <!-- Totals Breakdown -->
          <tr>
            <td align="right" style="padding-top: 10px;">
              <table border="0" cellpadding="0" cellspacing="0" style="width: 260px; font-size: 14px;">
                <tr>
                  <td style="padding: 8px 0; color: #a6a39a; text-align: left;">Subtotal</td>
                  <td style="padding: 8px 0; color: #e2e0d9; text-align: right; font-family: 'JetBrains Mono', 'Courier New', monospace;">${formatCurrency(order.subtotal)}</td>
                </tr>
                ${
                  order.shippingFee > 0
                    ? `
                <tr>
                  <td style="padding: 8px 0; color: #a6a39a; text-align: left;">Shipping Fee</td>
                  <td style="padding: 8px 0; color: #e2e0d9; text-align: right; font-family: 'JetBrains Mono', 'Courier New', monospace;">${formatCurrency(order.shippingFee)}</td>
                </tr>
                `
                    : `
                <tr>
                  <td style="padding: 8px 0; color: #a6a39a; text-align: left;">Shipping</td>
                  <td style="padding: 8px 0; color: #4ade80; text-align: right; text-transform: uppercase; font-size: 12px; font-weight: 700; letter-spacing: 0.05em;">Free</td>
                </tr>
                `
                }
                <tr style="border-top: 1px solid rgba(226, 224, 217, 0.15);">
                  <td style="padding: 16px 0 8px 0; font-size: 16px; font-weight: bold; color: #ffffff; text-align: left;">Total</td>
                  <td style="padding: 16px 0 8px 0; font-size: 18px; font-weight: bold; color: #d4af37; text-align: right; font-family: 'JetBrains Mono', 'Courier New', monospace;">${formatCurrency(order.total)}</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Shipping Address -->
          <tr>
            <td style="padding: 30px 0 10px 0; border-top: 1px solid rgba(226, 224, 217, 0.15);">
              <h3 style="font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #ffffff; margin: 0 0 12px 0;">Delivery Address</h3>
              <div style="font-size: 14px; line-height: 1.6; color: #e2e0d9;">
                <strong style="color: #ffffff;">${order.address.fullName}</strong><br>
                ${order.address.line1}<br>
                ${order.address.line2 ? `${order.address.line2}<br>` : ""}
                ${order.address.landmark ? `Landmark: ${order.address.landmark}<br>` : ""}
                ${order.address.city}, ${order.address.state} - ${order.address.pincode}<br>
                <span style="color: #a6a39a;">Phone:</span> ${order.address.phone}
              </div>
            </td>
          </tr>

          <!-- Footer Note -->
          <tr>
            <td align="center" style="padding-top: 40px; border-top: 1px solid rgba(226, 224, 217, 0.15); font-size: 12px; color: #a6a39a; line-height: 1.6;">
              <p style="margin: 0;">If you have any questions regarding your order, please reply to this email or contact support.</p>
              <p style="margin: 8px 0 0 0;">&copy; ${new Date().getFullYear()} Protein Plus. All rights reserved.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  if (!host || !user || !pass) {
    console.warn(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️  SMTP Credentials not configured in .env.local.
📧  SKIPPING EMAIL SEND.
📧  DRAFT EMAIL CONTENT PREVIEW:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TO:      ${to}
SUBJECT: Order Confirmed - ${order.id}
DATE:    ${formattedDate}
TOTAL:   ${formatCurrency(order.total)}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[HTML DRAFT GENERATED SUCCESSFULLY]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `);
    return { success: false, reason: "SMTP credentials not configured" };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
    });

    const info = await transporter.sendMail({
      from,
      to,
      subject: `Order Confirmed - ${order.id}`,
      html: emailHtml,
    });

    console.log(`✅ Order confirmation email sent to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Error sending order confirmation email:", error);
    throw error;
  }
}
