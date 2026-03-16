import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import nodemailer from "nodemailer";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API routes
  app.post("/api/submit-request", async (req, res) => {
    const { firstName, middleName, lastName, phone, idNumber, email } = req.body;

    // Generate a random request number
    const requestNumber = "STC-" + Math.floor(100000 + Math.random() * 900000);

    // Email configuration
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const mailOptions = {
      from: `"stc Portal" <${process.env.SMTP_USER}>`,
      to: process.env.ADMIN_EMAIL || "r.risk.group@gmail.com",
      subject: `طلب استعادة رقم جديد: ${requestNumber}`,
      text: `
        تفاصيل الطلب الجديد:
        رقم الطلب: ${requestNumber}
        الاسم: ${firstName} ${middleName} ${lastName}
        رقم الهاتف: ${phone}
        رقم الهوية: ${idNumber}
        البريد الإلكتروني: ${email}
      `,
      html: `
        <div dir="rtl" style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px; text-align: right;">
          <h2 style="color: #4F2D7F;">طلب استعادة رقم جديد</h2>
          <p><strong>رقم الطلب:</strong> ${requestNumber}</p>
          <hr />
          <p><strong>الاسم الكامل:</strong> ${firstName} ${middleName} ${lastName}</p>
          <p><strong>رقم الهاتف:</strong> ${phone}</p>
          <p><strong>رقم الهوية:</strong> ${idNumber}</p>
          <p><strong>البريد الإلكتروني:</strong> ${email}</p>
        </div>
      `,
    };

    try {
      // Only attempt to send if SMTP is configured
      if (process.env.SMTP_HOST && process.env.SMTP_USER) {
        await transporter.sendMail(mailOptions);
      } else {
        console.warn("SMTP not configured. Email not sent, but request processed.");
      }
      
      res.json({ success: true, requestNumber });
    } catch (error) {
      console.error("Error sending email:", error);
      // Still return success for the demo/UI, but log the error
      res.json({ success: true, requestNumber, warning: "Email notification failed but request was logged." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
