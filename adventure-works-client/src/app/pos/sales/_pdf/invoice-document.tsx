import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";

interface SaleData {
  order: {
    id: string;
    orderNumber: string;
    customerId: string;
    status: string;
    totalAmount: string;
    createdAt: string;
    updatedAt: string;
  };
  details: Array<{
    id: string;
    orderId: string;
    productId: string;
    quantity: number;
    unitPrice: string;
    lineTotal: string;
    createdAt: string;
    updatedAt: string;
  }>;
  dte: {
    id: string;
    customer: string;
    customerEmail: string;
    customerAddress: string;
    customerDui: string;
    customerPhone: string;
    customerNit: string;
    payMethod: string;
    docType: string;
    numControl: string;
    seal: string;
    salesOrderId: string;
    createdAt: string;
    updatedAt: string;
  };
}

interface InvoiceDocumentProps {
  data: SaleData;
}

// Helper functions for Spanish translations
const getPaymentMethodLabel = (payMethod: string): string => {
  const paymentMethodMap: Record<string, string> = {
    CREDIT_CARD: "Tarjeta de crédito",
    CASH: "Efectivo",
    TRANSFER: "Transferencia bancaria",
  };
  return paymentMethodMap[payMethod] || payMethod;
};

const getDocumentTypeLabel = (docType: string): string => {
  const documentTypeMap: Record<string, string> = {
    BILL: "Factura",
    TAX_CREDIT: "Crédito Fiscal",
    CONSUMER_FINAL: "Consumidor Final",
  };
  return documentTypeMap[docType] || docType;
};

export const InvoiceDocument = ({ data }: InvoiceDocumentProps) => (
  <Document>
    <Page style={styles.page}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.titleSection}>
            <Text style={styles.documentTitle}>
              DOCUMENTO TRIBUTARIO ELECTRÓNICO
            </Text>
            <Text style={styles.documentType}>
              {getDocumentTypeLabel(data.dte.docType).toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.headerInfo}>
          <View style={styles.leftInfo}>
            <View style={styles.infoColumn}>
              <Text style={styles.label}>Código de Generación:</Text>
              <Text style={styles.value}>{data.dte.id}</Text>
            </View>
            <View style={styles.infoColumn}>
              <Text style={styles.label}>Número de Control:</Text>
              <Text style={styles.value}>{data.dte.numControl}</Text>
            </View>
            <View style={styles.infoColumn}>
              <Text style={styles.label}>Sello de Recepción:</Text>
              <Text style={styles.value}>{data.dte.seal}</Text>
            </View>
          </View>

          <View style={styles.qrCodePlaceholder}>
            <Text style={styles.qrText}>QR CODE</Text>
          </View>

          <View style={styles.rightInfo}>
            <View style={styles.infoColumn}>
              <Text style={styles.label}>Modelo de Facturación:</Text>
              <Text style={styles.value}>Previo</Text>
            </View>
            <View style={styles.infoColumn}>
              <Text style={styles.label}>Tipo de Transmisión:</Text>
              <Text style={styles.value}>Normal</Text>
            </View>
            <View style={styles.infoColumn}>
              <Text style={styles.label}>Fecha y Hora de Generación:</Text>
              <Text style={styles.value}>
                {new Date(data.dte.createdAt).toLocaleString("es-SV", {
                  year: "numeric",
                  month: "2-digit",
                  day: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Emisor and Receptor Info */}
      <View style={styles.partiesSection}>
        {/* Emisor (Sender) */}
        <View style={styles.partyBox}>
          <Text style={styles.partyTitle}>EMISOR</Text>
          <View style={styles.partyInfo}>
            <Text style={styles.partyLabel}>Nombre o razón social:</Text>
            <Text style={styles.partyValue}>Adventure Works S.A. de C.V.</Text>

            <Text style={styles.partyLabel}>NIT:</Text>
            <Text style={styles.partyValue}>9001239175123-1</Text>

            <Text style={styles.partyLabel}>NRC:</Text>
            <Text style={styles.partyValue}>087123-1</Text>

            <Text style={styles.partyLabel}>Actividad económica:</Text>
            <Text style={styles.partyValue}>
              Venta de bicicletas y repuestos
            </Text>

            <Text style={styles.partyLabel}>Dirección:</Text>
            <Text style={styles.partyValue}>
              Cada 32, Paseo General Escalon, San Salvador, El salvador
            </Text>

            <Text style={styles.partyLabel}>Número de teléfono:</Text>
            <Text style={styles.partyValue}>9987-1231</Text>

            <Text style={styles.partyLabel}>Correo electrónico:</Text>
            <Text style={styles.partyValue}>contacto@adventureworks.com</Text>

            <Text style={styles.partyLabel}>Nombre Comercial:</Text>
            <Text style={styles.partyValue}>-</Text>

            <Text style={styles.partyLabel}>Tipo de establecimiento:</Text>
            <Text style={styles.partyValue}>Casa Matriz</Text>
          </View>
        </View>

        {/* Receptor (Recipient) */}
        <View style={styles.partyBox}>
          <Text style={styles.partyTitle}>RECEPTOR</Text>
          <View style={styles.partyInfo}>
            <Text style={styles.partyLabel}>Nombre o razón social:</Text>
            <Text style={styles.partyValue}>{data.dte.customer}</Text>

            <Text style={styles.partyLabel}>DUI:</Text>
            <Text style={styles.partyValue}>{data.dte.customerDui}</Text>

            <Text style={styles.partyLabel}>Correo electrónico:</Text>
            <Text style={styles.partyValue}>{data.dte.customerEmail}</Text>

            <Text style={styles.partyLabel}>Dirección:</Text>
            <Text style={styles.partyValue}>{data.dte.customerAddress}</Text>

            <Text style={styles.partyLabel}>Número de teléfono:</Text>
            <Text style={styles.partyValue}>{data.dte.customerPhone}</Text>
          </View>
        </View>
      </View>

      {/* Items Table */}
      <View style={styles.itemsSection}>
        <Text style={styles.sectionTitle}>DETALLE DE PRODUCTOS</Text>
        <View style={styles.tableHeader}>
          <Text style={styles.tableHeaderText}>Producto</Text>
          <Text style={styles.tableHeaderText}>Cantidad</Text>
          <Text style={styles.tableHeaderText}>Precio Unit.</Text>
          <Text style={styles.tableHeaderText}>Total</Text>
        </View>
        {data.details.map((item, index) => (
          <View key={item.id} style={styles.tableRow}>
            <Text style={styles.tableCell}>{index + 1}.</Text>
            <Text style={styles.tableCell}>{item.quantity}</Text>
            <Text style={styles.tableCell}>${item.unitPrice}</Text>
            <Text style={styles.tableCell}>${item.lineTotal}</Text>
          </View>
        ))}
      </View>

      {/* Totals */}
      <View style={styles.totalsSection}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>SUBTOTAL:</Text>
          <Text style={styles.totalValue}>
            ${(parseFloat(data.order.totalAmount) / 1.13).toFixed(2)}
          </Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>IVA (13%):</Text>
          <Text style={styles.totalValue}>
            ${((parseFloat(data.order.totalAmount) * 0.13) / 1.13).toFixed(2)}
          </Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>TOTAL:</Text>
          <Text style={styles.totalValue}>${data.order.totalAmount}</Text>
        </View>
      </View>

      {/* Payment Method */}
      <View style={styles.paymentSection}>
        <Text style={styles.sectionTitle}>MÉTODO DE PAGO</Text>
        <Text style={styles.paymentMethod}>
          {getPaymentMethodLabel(data.dte.payMethod)}
        </Text>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          <Text style={styles.footerText}>{data.dte.seal}</Text>
          Documento generado electrónicamente
        </Text>
      </View>
    </Page>
  </Document>
);

Font.register({
  family: "Oswald",
  src: "https://fonts.gstatic.com/s/oswald/v13/Y_TKV6o8WovbUd3m_X9aAA.ttf",
});

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 10,
    fontFamily: "Helvetica",
  },
  header: {
    marginBottom: 15,
    border: "1 solid #ddd",
    borderRadius: 8,
    padding: 15,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 15,
  },
  logoSection: {
    alignItems: "center",
    flex: 1,
  },
  logo: {
    width: 60,
    height: 24,
    marginBottom: 5,
  },
  companyName: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 2,
  },
  companySubtitle: {
    fontSize: 10,
    color: "#666",
  },
  titleSection: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  documentTitle: {
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 5,
  },
  documentType: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#333",
  },
  versionSection: {
    alignItems: "flex-end",
    flex: 1,
  },
  versionText: {
    fontSize: 10,
    fontWeight: "bold",
  },
  headerInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  leftInfo: {
    flex: 1,
  },
  rightInfo: {
    flex: 1,
    paddingLeft: 30,
  },
  qrCodePlaceholder: {
    width: 60,
    height: 60,
    border: "1 solid #ccc",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 10,
  },
  qrText: {
    fontSize: 8,
    color: "#999",
  },
  infoColumn: {
    marginBottom: 5,
  },
  label: {
    fontWeight: "bold",
    fontSize: 9,
  },
  value: {
    color: "#333",
    fontSize: 9,
  },
  partiesSection: {
    flexDirection: "row",
    marginBottom: 20,
    gap: 10,
  },
  partyBox: {
    flex: 1,
    border: "1 solid #ccc",
    borderRadius: 5,
    padding: 10,
  },
  partyTitle: {
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
    backgroundColor: "#f0f0f0",
    padding: 5,
  },
  partyInfo: {
    padding: 5,
  },
  partyLabel: {
    fontSize: 9,
    fontWeight: "bold",
    marginBottom: 2,
    marginTop: 3,
  },
  partyValue: {
    fontSize: 9,
    marginBottom: 2,
    color: "#333",
  },
  sectionTitle: {
    fontSize: 8,
    fontWeight: "bold",
    marginBottom: 8,
    backgroundColor: "#f0f0f0",
    padding: 5,
  },
  itemsSection: {
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#e0e0e0",
    padding: 8,
    marginBottom: 5,
  },
  tableHeaderText: {
    flex: 1,
    fontWeight: "bold",
    textAlign: "center",
  },
  tableRow: {
    flexDirection: "row",
    padding: 8,
    borderBottom: "1 solid #ddd",
  },
  tableCell: {
    flex: 1,
    textAlign: "center",
  },
  totalsSection: {
    marginBottom: 20,
    alignItems: "flex-end",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: 200,
    marginBottom: 5,
  },
  totalLabel: {
    fontWeight: "bold",
    fontSize: 8,
  },
  totalValue: {
    fontWeight: "bold",
    fontSize: 8,
  },
  paymentSection: {
    marginBottom: 20,
  },
  paymentMethod: {
    fontSize: 8,
    fontWeight: "bold",
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 30,
    right: 30,
    textAlign: "center",
  },
  footerText: {
    fontSize: 8,
    color: "#666",
    marginBottom: 2,
  },
});
