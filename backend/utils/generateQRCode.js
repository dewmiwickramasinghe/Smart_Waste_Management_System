const QRCode = require('qrcode');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generateQRCode = async (tagCode, userId, address) => {
  try {
    // Generate QR code data URL
    const qrDataUrl = await QRCode.toDataURL(tagCode, {
      width: 200,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    // Create PDF document
    const doc = new PDFDocument();
    const pdfPath = path.join(__dirname, '../uploads', `qr-tag-${tagCode}.pdf`);
    
    // Ensure uploads directory exists
    const uploadsDir = path.dirname(pdfPath);
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    doc.pipe(fs.createWriteStream(pdfPath));

    // Add title
    doc.fontSize(20).text('Smart Waste Management System', 50, 50);
    doc.fontSize(16).text('Bin QR Tag', 50, 80);

    // Add QR code image
    const qrImageBuffer = Buffer.from(qrDataUrl.split(',')[1], 'base64');
    doc.image(qrImageBuffer, 50, 120, { width: 200 });

    // Add tag information
    doc.fontSize(12);
    doc.text(`Tag Code: ${tagCode}`, 50, 340);
    doc.text(`User ID: ${userId}`, 50, 360);
    doc.text(`Address: ${address}`, 50, 380);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 50, 400);

    // Add instructions
    doc.fontSize(10);
    doc.text('Instructions:', 50, 430);
    doc.text('1. Attach this QR code to your waste bin', 50, 450);
    doc.text('2. Keep this tag safe for verification purposes', 50, 470);
    doc.text('3. Contact support if tag is lost or damaged', 50, 490);

    doc.end();

    return {
      qrDataUrl,
      pdfPath
    };
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw new Error('Failed to generate QR code');
  }
};

module.exports = generateQRCode;
