function generarPDF() {
    const factura = document.getElementById("factura");

    html2canvas(factura).then(canvas => {
        const imgData = canvas.toDataURL("image/png");
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        doc.addImage(imgData, 'PNG', 10, 10);
        doc.save("Factura.pdf");
    });
}

