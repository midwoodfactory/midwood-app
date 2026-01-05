import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const formatCurrency = (val) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(val);

// Base64 Logo (Placeholder - transparent background preferred)
// Ideally, fetch this from a URL or import it if bundler supports strings.
// For now we will use a text header but the user asked for "Logo".
// We will try to fetch the local logo or paint a better graphical header.
// Simplified approach: Draw a Gold Rectangle with "MW" logo art if actual image is missing, 
// OR try to load the image. Since we can't easily rely on external requests in purely client-side generated PDF without CORS or bundles, 
// I'll stick to a very high-end looking typography-based logo unless I embed base64. 
// I will simulate the logo with shapes to ensure it works offline.

export const generateBudgetPDF = ({ itemName, totalMaterialCost, laborCost, totalProdCost, suggestedPrice, materialsList, clientName, deliveryDays }) => {
    const doc = new jsPDF();

    // --- Header ---
    // White Background (Default)

    // Add Logo (Black Version)
    try {
        const logoImg = new Image();
        logoImg.src = "/logo-black-pdf.png";
        doc.addImage(logoImg, 'PNG', 15, 8, 35, 35);
    } catch (e) {
        // Fallback
    }

    // Main Brand Name
    doc.setTextColor(0, 0, 0); // Black text
    doc.setFontSize(36);
    doc.setFont("times", "roman");
    doc.text("MIDWOOD", 55, 30);

    doc.setTextColor(50, 50, 50); // Dark gray subtitle
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("DISEÑO ESTRUCTURAL & FABRICACIÓN", 55, 38, { align: 'left' });

    // --- Info Block ---
    const today = new Date().toLocaleDateString('es-AR', { year: 'numeric', month: 'long', day: 'numeric' });

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text(`Fecha: ${today}`, 15, 55);

    if (clientName) {
        doc.text(`Cliente: ${clientName}`, 15, 62);
    }

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(`Presupuesto: ${itemName}`, 15, 75);

    // --- Materials & Details Table ---
    // Preparing data for table
    const tableBody = materialsList.map(item => [
        item.material,
        item.qty > 0 ? item.qty : '-',
        item.details
    ]);

    // We don't necessarily want to show raw material costs to the client, just the final price.
    // However, if this is for the *client*, we probably just want the Description and total Price.
    // If it's for internal use, we want the breakdown.
    // The user asked for "Professional Budgets" (Presupuesto) which usually implies for the CUSTOMER.
    // So I will hide the breakdown of material costs and just show the final suggested price, possibly broken down by broad categories if needed, but usually just a total or "Mueble X ... $Price".

    // Let's make it a nice customized proposal.

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text("Detalle del trabajo:", 15, 85);

    autoTable(doc, {
        startY: 90,
        head: [['Ítem', 'Descripción']],
        body: [
            ['Modelo', itemName],
            ['Materiales', 'Madera Petiribí y Estructura en Hierro'],
            ['Terminación', 'Laca poliuretánica de alta resistencia'],
            ['Tiempo de Entrega', `${deliveryDays || '20-30'} días hábiles`]
        ],
        theme: 'grid',
        headStyles: { fillColor: [0, 0, 0], textColor: [212, 175, 55], fontStyle: 'bold' },
        styles: { fontSize: 11, cellPadding: 4 },
        columnStyles: {
            0: { fontStyle: 'bold', cellWidth: 50 },
        }
    });

    // --- Price Section ---
    const finalY = doc.lastAutoTable.finalY + 20;

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Inversión Total:", 140, finalY, { align: 'right' });

    doc.setFontSize(22);
    doc.setTextColor(0, 0, 0);
    doc.text(formatCurrency(suggestedPrice), 195, finalY, { align: 'right' });

    doc.setFontSize(10);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(100, 100, 100);
    doc.text("* Presupuesto válido por 10 días.", 195, finalY + 10, { align: 'right' });
    doc.text("* Forma de pago: 50% anticipo, 50% contra entrega.", 195, finalY + 15, { align: 'right' });

    // --- Footer ---
    const pageHeight = doc.internal.pageSize.height;
    doc.setFillColor(240, 240, 240);
    doc.rect(0, pageHeight - 20, 210, 20, 'F');
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text("Midwood Muebles - www.midwood.com.ar", 105, pageHeight - 8, { align: 'center' });

    // Save
    doc.save(`Presupuesto_Midwood_${itemName.replace(/\s+/g, '_')}.pdf`);
};
