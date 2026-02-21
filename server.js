const express = require("express");
const PDFDocument = require("pdfkit");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());
app.use(cors());

// ================================
// CONFIGURACIÓN
// ================================
const IVA = 0.15;
const PORT = 3000;

// ================================
// RUTA PRINCIPAL
// ================================
app.get("/", (req, res) => {
    res.send("API de Facturación funcionando correctamente 🚀");
});

// ================================
// GENERAR FACTURA PDF
// ================================
app.post("/factura", (req, res) => {

    try {

        const factura = req.body;

        if (!factura.numero || !factura.cliente || !factura.productos) {
            return res.status(400).json({
                error: "Datos incompletos para generar la factura"
            });
        }

        const doc = new PDFDocument({ margin: 50 });

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            `attachment; filename=Factura_${factura.numero}.pdf`
        );

        doc.pipe(res);

        // ================================
        // LOGO (opcional)
        // ================================
        const logoPath = path.join(__dirname, "logo.png");
        if (fs.existsSync(logoPath)) {
            doc.image(logoPath, 50, 45, { width: 100 });
        }

        // ================================
        // ENCABEZADO
        // ================================
        doc
            .fontSize(20)
            .text("FACTURA", 400, 50, { align: "right" });

        doc
            .fontSize(10)
            .text(`Factura N°: ${factura.numero}`, 400, 80, { align: "right" })
            .text(`Fecha: ${factura.fecha || new Date().toLocaleDateString()}`, 400, 95, { align: "right" });

        doc.moveDown(4);

        // ================================
        // DATOS CLIENTE
        // ================================
        doc
            .fontSize(12)
            .text("Datos del Cliente:", 50, 150)
            .fontSize(10)
            .text(`Nombre: ${factura.cliente}`, 50, 165)
            .text(`Identificación: ${factura.identificacion || "N/A"}`, 50, 180)
            .text(`Dirección: ${factura.direccion || "N/A"}`, 50, 195);

        doc.moveDown(4);

        // ================================
        // TABLA DE PRODUCTOS
        // ================================
        let y = 240;

        doc.fontSize(11).text("Producto", 50, y);
        doc.text("Cant.", 250, y);
        doc.text("Precio", 300, y);
        doc.text("Subtotal", 380, y);

        y += 20;

        let subtotalGeneral = 0;

        factura.productos.forEach((producto) => {

            const subtotal = producto.cantidad * producto.precio;
            subtotalGeneral += subtotal;

            doc.fontSize(10)
                .text(producto.nombre, 50, y)
                .text(producto.cantidad.toString(), 250, y)
                .text(`$${producto.precio.toFixed(2)}`, 300, y)
                .text(`$${subtotal.toFixed(2)}`, 380, y);

            y += 20;
        });

        // ================================
        // TOTALES
        // ================================
        const ivaCalculado = subtotalGeneral * IVA;
        const total = subtotalGeneral + ivaCalculado;

        y += 20;

        doc
            .fontSize(11)
            .text(`Subtotal: $${subtotalGeneral.toFixed(2)}`, 350, y);

        y += 15;
        doc.text(`IVA (15%): $${ivaCalculado.toFixed(2)}`, 350, y);

        y += 15;
        doc
            .fontSize(13)
            .text(`TOTAL: $${total.toFixed(2)}`, 350, y);

        // ================================
        // PIE DE PÁGINA
        // ================================
        doc
            .fontSize(9)
            .text(
                "Gracias por su compra.",
                50,
                700,
                { align: "center", width: 500 }
            );

        doc.end();

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Error al generar la factura"
        });
    }
});

// ================================
// INICIAR SERVIDOR
// ================================
app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
