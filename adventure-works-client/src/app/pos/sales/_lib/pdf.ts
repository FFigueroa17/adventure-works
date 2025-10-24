"use server";

import { CreateSaleResponseData } from "@/app/pos/sales/_lib/mutations";
import { InvoiceDocument } from "@/app/pos/sales/_pdf/invoice-document";
import { DocumentProps, renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export const generatePDF = async (data: CreateSaleResponseData) => {
  try {
    const element = React.createElement(InvoiceDocument, { data });
    const pdfBuffer = await renderToBuffer(
      element as React.ReactElement<DocumentProps>
    );
    const pdfBase64 = pdfBuffer.toString("base64");

    return pdfBase64;
  } catch (error) {
    console.log({ error });
    throw new Error("Failed to generate PDF");
  }
};

export const sendPDF = async (data: CreateSaleResponseData) => {
  try {
    const pdf = await generatePDF(data);

    // Create JSON data for attachment
    const jsonData = JSON.stringify(data, null, 2);
    const jsonBase64 = Buffer.from(jsonData).toString("base64");

    const email = await resend.emails.send({
      from: "Adventure Works S.A. de C.V. <noreply@resend.dev>",
      to: "00019921@uca.edu.sv",
      subject: `Adventure Works - DTE ${data.dte.numControl}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Adventure Works - DTE</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
              background-color: #f8f9fa;
            }
            .container {
              background: white;
              padding: 30px;
              border-radius: 8px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .header {
              text-align: center;
              border-bottom: 2px solid #e9ecef;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .logo {
              font-size: 24px;
              font-weight: bold;
              color: #2c3e50;
              margin-bottom: 10px;
            }
            .greeting {
              font-size: 18px;
              margin-bottom: 20px;
              color: #495057;
            }
            .content {
              margin-bottom: 30px;
            }
            .info-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 15px;
              margin: 20px 0;
            }
            .info-item {
              background: #f8f9fa;
              padding: 15px;
              border-radius: 6px;
              border-left: 4px solid #007bff;
            }
            .info-label {
              font-weight: 600;
              color: #495057;
              font-size: 14px;
              margin-bottom: 5px;
            }
            .info-value {
              color: #212529;
              font-size: 16px;
            }
            .attachments {
              background: #e3f2fd;
              padding: 20px;
              border-radius: 6px;
              border-left: 4px solid #2196f3;
            }
            .attachments h3 {
              margin: 0 0 15px 0;
              color: #1976d2;
              font-size: 18px;
            }
            .attachment-item {
              background: white;
              padding: 15px;
              margin: 10px 0;
              border-radius: 4px;
              border: 1px solid #bbdefb;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #e9ecef;
              color: #6c757d;
              font-size: 14px;
            }
            @media (max-width: 600px) {
              .info-grid {
                grid-template-columns: 1fr;
              }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="greeting">
              Estimado/a <strong>${data.dte.customer}</strong>,
            </div>
            
            <div class="content">
              <p>Le informamos que su compra ha sido procesada exitosamente. Adjunto encontrará:</p>
              
              <div class="info-grid">
                <div class="info-item">
                  <div class="info-label">Número de Control</div>
                  <div class="info-value">${data.dte.numControl}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Número de Orden</div>
                  <div class="info-value">${data.order.orderNumber}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Total</div>
                  <div class="info-value">$${data.order.totalAmount}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Método de Pago</div>
                  <div class="info-value">${data.dte.payMethod}</div>
                </div>
              </div>
              
              <p style="margin-top: 25px;">
                <strong>IMPORTANTE:</strong> Conserve estos documentos para sus registros contables y fiscales.
                Si tiene alguna pregunta, no dude en contactarnos.
              </p>
            </div>
            
            <div class="footer">
              <p>Gracias por elegir Adventure Works S.A. de C.V.</p>
              <p>Este es un correo automático, por favor no responda a esta dirección.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      attachments: [
        {
          filename: `${data.dte.numControl}.pdf`,
          content: pdf,
          contentType: "application/pdf",
        },
        {
          filename: `${data.dte.numControl}-data.json`,
          content: jsonBase64,
          contentType: "application/json",
        },
      ],
    });

    return email;
  } catch (error) {
    console.log({ error });
    throw new Error("Failed to send PDF email");
  }
};
