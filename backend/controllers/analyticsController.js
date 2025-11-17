const CollectionRequest = require('../models/CollectionRequest');
const Bill = require('../models/Bill');
const Payment = require('../models/Payment');
const User = require('../models/User');
const PDFDocument = require('pdfkit');

// @desc    Get recycling composition analytics
// @route   GET /api/analytics/recycling-composition
// @access  Private (Admin/Authority)
exports.getRecyclingComposition = async (req, res, next) => {
  try {
    const { startDate, endDate, zone, wasteType } = req.query;
    
    // Build filter object
    const filter = {};
    
    if (startDate && endDate) {
      filter.preferredDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    if (wasteType && wasteType !== 'All Types') {
      filter.wasteType = wasteType;
    }

    // Get collection requests with aggregation
    const compositionData = await CollectionRequest.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$wasteType',
          totalQuantity: { $sum: '$quantity' },
          count: { $sum: 1 }
        }
      },
      { $sort: { totalQuantity: -1 } }
    ]);

    // Calculate percentages and format for chart
    const totalQuantity = compositionData.reduce((sum, item) => sum + item.totalQuantity, 0);
    
    const chartData = compositionData.map(item => ({
      name: item._id,
      value: totalQuantity > 0 ? Math.round((item.totalQuantity / totalQuantity) * 100) : 0,
      quantity: item.totalQuantity,
      count: item.count,
      color: getWasteTypeColor(item._id)
    }));

    res.status(200).json({
      success: true,
      data: chartData,
      totalQuantity: chartData.reduce((sum, item) => sum + item.quantity, 0),
      dateRange: { startDate, endDate }
    });
  } catch (error) {
    console.error('Error in getRecyclingComposition:', error);
    next(error);
  }
};

// @desc    Get zone insights analytics
// @route   GET /api/analytics/zone-insights
// @access  Private (Admin/Authority)
exports.getZoneInsights = async (req, res, next) => {
  try {
    const { startDate, endDate, wasteType } = req.query;
    
    // Build filter object
    const filter = {};
    
    if (startDate && endDate) {
      filter.preferredDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    if (wasteType && wasteType !== 'All Types') {
      filter.wasteType = wasteType;
    }

    // Get real data by looking up user addresses and extracting zones
    const zoneData = await CollectionRequest.aggregate([
      { $match: filter },
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $addFields: {
          zone: {
            $cond: {
              if: { $regexMatch: { input: '$user.address.city', regex: /Colombo/i } },
              then: 'Zone A',
              else: {
                $cond: {
                  if: { $regexMatch: { input: '$user.address.city', regex: /Kandy|Nuwara Eliya/i } },
                  then: 'Zone B',
                  else: {
                    $cond: {
                      if: { $regexMatch: { input: '$user.address.city', regex: /Galle|Matara/i } },
                      then: 'Zone C',
                      else: 'Zone D'
                    }
                  }
                }
              }
            }
          }
        }
      },
      {
        $group: {
          _id: {
            zone: '$zone',
            wasteType: '$wasteType'
          },
          totalQuantity: { $sum: '$quantity' }
        }
      },
      {
        $group: {
          _id: '$_id.zone',
          wasteTypes: {
            $push: {
              wasteType: '$_id.wasteType',
              quantity: '$totalQuantity'
            }
          }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    // Format data for chart
    const chartData = zoneData.map(zone => {
      const zoneInfo = { zone: zone._id };
      
      zone.wasteTypes.forEach(wt => {
        const key = wt.wasteType.toLowerCase().replace(/\s+/g, '');
        zoneInfo[key] = wt.quantity;
      });
      
      return zoneInfo;
    });

    res.status(200).json({
      success: true,
      data: chartData,
      dateRange: { startDate, endDate }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Export analytics data to PDF
// @route   GET /api/analytics/export-pdf
// @access  Private (Admin/Authority)
exports.exportToPDF = async (req, res, next) => {
  try {
    const { startDate, endDate, zone, wasteType } = req.query;
    
    // Get data for export
    const [compositionData, zoneData] = await Promise.all([
      getRecyclingCompositionData(startDate, endDate, zone, wasteType),
      getZoneInsightsData(startDate, endDate, wasteType)
    ]);

    // Generate PDF content
    const pdfBuffer = await generateAnalyticsPDF(compositionData, zoneData, { startDate, endDate, zone, wasteType });
    
    // Set headers for PDF download
    const filename = `analytics-report-${new Date().toISOString().split('T')[0]}.pdf`;
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.status(200).send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

// @desc    Export analytics data to CSV
// @route   GET /api/analytics/export-csv
// @access  Private (Admin/Authority)
exports.exportToCSV = async (req, res, next) => {
  try {
    const { startDate, endDate, zone, wasteType } = req.query;
    
    // Get data for export
    const [compositionData, zoneData] = await Promise.all([
      getRecyclingCompositionData(startDate, endDate, zone, wasteType),
      getZoneInsightsData(startDate, endDate, wasteType)
    ]);

    // Generate CSV content
    const csvContent = generateAnalyticsCSV(compositionData, zoneData, { startDate, endDate, zone, wasteType });
    
    // Set headers for file download
    const filename = `analytics-report-${new Date().toISOString().split('T')[0]}.csv`;
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.status(200).send(csvContent);
  } catch (error) {
    next(error);
  }
};

// Helper function to get waste type color
function getWasteTypeColor(wasteType) {
  const colors = {
    'Organic': '#14b8a6',
    'Plastic': '#1e40af',
    'Paper & Cardboard': '#3b82f6',
    'Glass': '#60a5fa',
    'Metal': '#7dd3fc',
    'Electronic': '#f59e0b',
    'Hazardous': '#ef4444'
  };
  
  return colors[wasteType] || '#6b7280';
}

// Helper function to get recycling composition data
async function getRecyclingCompositionData(startDate, endDate, zone, wasteType) {
  try {
    const filter = {};
    
    if (startDate && endDate) {
      filter.preferredDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    if (wasteType && wasteType !== 'All Types') {
      filter.wasteType = wasteType;
    }

    const data = await CollectionRequest.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$wasteType',
          totalQuantity: { $sum: '$quantity' },
          count: { $sum: 1 }
        }
      },
      { $sort: { totalQuantity: -1 } }
    ]);

    return data;
  } catch (error) {
    console.error('Error in getRecyclingCompositionData:', error);
    return [];
  }
}

// Helper function to get zone insights data
async function getZoneInsightsData(startDate, endDate, wasteType) {
  try {
    const filter = {};
    
    if (startDate && endDate) {
      filter.preferredDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    if (wasteType && wasteType !== 'All Types') {
      filter.wasteType = wasteType;
    }

    return await CollectionRequest.aggregate([
      { $match: filter },
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $addFields: {
          zone: {
            $cond: {
              if: { $regexMatch: { input: '$user.address.city', regex: /Colombo/i } },
              then: 'Zone A',
              else: {
                $cond: {
                  if: { $regexMatch: { input: '$user.address.city', regex: /Kandy|Nuwara Eliya/i } },
                  then: 'Zone B',
                  else: {
                    $cond: {
                      if: { $regexMatch: { input: '$user.address.city', regex: /Galle|Matara/i } },
                      then: 'Zone C',
                      else: 'Zone D'
                    }
                  }
                }
              }
            }
          }
        }
      },
      {
        $group: {
          _id: {
            zone: '$zone',
            wasteType: '$wasteType'
          },
          totalQuantity: { $sum: '$quantity' }
        }
      },
      {
        $group: {
          _id: '$_id.zone',
          wasteTypes: {
            $push: {
              wasteType: '$_id.wasteType',
              quantity: '$totalQuantity'
            }
          }
        }
      },
      { $sort: { '_id': 1 } }
    ]);
  } catch (error) {
    console.error('Error in getZoneInsightsData:', error);
    return [];
  }
}

// Helper function to generate CSV content
function generateAnalyticsCSV(compositionData, zoneData, filters) {
  let csvContent = '';
  
  // Header
  csvContent += 'Smart Waste Management System - Analytics Report\n';
  csvContent += `Generated on: ${new Date().toLocaleString()}\n`;
  csvContent += `Date Range: ${filters.startDate ? new Date(filters.startDate).toLocaleDateString() : 'All'} to ${filters.endDate ? new Date(filters.endDate).toLocaleDateString() : 'All'}\n`;
  csvContent += `Zone: ${filters.zone || 'All Zones'}\n`;
  csvContent += `Waste Type: ${filters.wasteType || 'All Types'}\n\n`;
  
  // Recycling Composition Section
  csvContent += 'RECYCLING COMPOSITION\n';
  csvContent += 'Waste Type,Total Quantity,Count,Percentage\n';
  
  const totalQuantity = compositionData.reduce((sum, item) => sum + item.totalQuantity, 0);
  
  compositionData.forEach(item => {
    const percentage = totalQuantity > 0 ? ((item.totalQuantity / totalQuantity) * 100).toFixed(2) : 0;
    csvContent += `"${item._id}",${item.totalQuantity},${item.count},${percentage}%\n`;
  });
  
  csvContent += '\n';
  
  // Zone Insights Section
  csvContent += 'ZONE INSIGHTS\n';
  csvContent += 'Zone,Waste Type,Total Quantity\n';
  
  zoneData.forEach(zone => {
    if (zone.wasteTypes && zone.wasteTypes.length > 0) {
      zone.wasteTypes.forEach(wasteType => {
        csvContent += `"${zone._id}","${wasteType.wasteType}",${wasteType.quantity}\n`;
      });
    } else {
      csvContent += `"${zone._id}","No Data",0\n`;
    }
  });
  
  csvContent += '\n';
  
  // Summary Section
  csvContent += 'SUMMARY\n';
  csvContent += `Total Waste Types: ${compositionData.length}\n`;
  csvContent += `Total Zones: ${zoneData.length}\n`;
  csvContent += `Total Quantity: ${totalQuantity}\n`;
  csvContent += `Average per Waste Type: ${compositionData.length > 0 ? (totalQuantity / compositionData.length).toFixed(2) : 0}\n`;
  
  return csvContent;
}

// Helper function to generate PDF content
async function generateAnalyticsPDF(compositionData, zoneData, filters) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const buffers = [];
      
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });
      doc.on('error', reject);

      // Header
      doc.fontSize(20).font('Helvetica-Bold')
         .text('Smart Waste Management System', 50, 50, { align: 'center' });
      
      doc.fontSize(16).font('Helvetica')
         .text('Analytics Report', 50, 80, { align: 'center' });
      
      // Report metadata
      doc.fontSize(10).font('Helvetica')
         .text(`Generated on: ${new Date().toLocaleString()}`, 50, 120)
         .text(`Date Range: ${filters.startDate ? new Date(filters.startDate).toLocaleDateString() : 'All'} to ${filters.endDate ? new Date(filters.endDate).toLocaleDateString() : 'All'}`, 50, 135)
         .text(`Zone: ${filters.zone || 'All Zones'}`, 50, 150)
         .text(`Waste Type: ${filters.wasteType || 'All Types'}`, 50, 165);

      let yPosition = 200;

      // Recycling Composition Section
      doc.fontSize(14).font('Helvetica-Bold')
         .text('Recycling Composition', 50, yPosition);
      
      yPosition += 30;
      
      // Table header
      doc.fontSize(10).font('Helvetica-Bold')
         .text('Waste Type', 50, yPosition)
         .text('Total Quantity', 200, yPosition)
         .text('Count', 300, yPosition)
         .text('Percentage', 350, yPosition);
      
      yPosition += 20;
      
      // Draw line under header
      doc.moveTo(50, yPosition - 5).lineTo(450, yPosition - 5).stroke();
      
      const totalQuantity = compositionData.reduce((sum, item) => sum + item.totalQuantity, 0);
      
      compositionData.forEach(item => {
        const percentage = totalQuantity > 0 ? ((item.totalQuantity / totalQuantity) * 100).toFixed(2) : 0;
        
        doc.fontSize(10).font('Helvetica')
           .text(`"${item._id}"`, 50, yPosition)
           .text(item.totalQuantity.toString(), 200, yPosition)
           .text(item.count.toString(), 300, yPosition)
           .text(`${percentage}%`, 350, yPosition);
        
        yPosition += 20;
        
        // Add new page if needed
        if (yPosition > 700) {
          doc.addPage();
          yPosition = 50;
        }
      });

      yPosition += 20;

      // Zone Insights Section
      doc.fontSize(14).font('Helvetica-Bold')
         .text('Zone Insights', 50, yPosition);
      
      yPosition += 30;
      
      // Table header
      doc.fontSize(10).font('Helvetica-Bold')
         .text('Zone', 50, yPosition)
         .text('Waste Type', 150, yPosition)
         .text('Total Quantity', 300, yPosition);
      
      yPosition += 20;
      
      // Draw line under header
      doc.moveTo(50, yPosition - 5).lineTo(450, yPosition - 5).stroke();
      
      zoneData.forEach(zone => {
        if (zone.wasteTypes && zone.wasteTypes.length > 0) {
          zone.wasteTypes.forEach(wasteType => {
            doc.fontSize(10).font('Helvetica')
               .text(`"${zone._id}"`, 50, yPosition)
               .text(`"${wasteType.wasteType}"`, 150, yPosition)
               .text(wasteType.quantity.toString(), 300, yPosition);
            
            yPosition += 20;
            
            // Add new page if needed
            if (yPosition > 700) {
              doc.addPage();
              yPosition = 50;
            }
          });
        } else {
          doc.fontSize(10).font('Helvetica')
             .text(`"${zone._id}"`, 50, yPosition)
             .text('No Data', 150, yPosition)
             .text('0', 300, yPosition);
          
          yPosition += 20;
        }
      });

      yPosition += 30;

      // Summary Section
      doc.fontSize(14).font('Helvetica-Bold')
         .text('Summary', 50, yPosition);
      
      yPosition += 30;
      
      doc.fontSize(10).font('Helvetica')
         .text(`Total Waste Types: ${compositionData.length}`, 50, yPosition)
         .text(`Total Zones: ${zoneData.length}`, 50, yPosition + 15)
         .text(`Total Quantity: ${totalQuantity}`, 50, yPosition + 30)
         .text(`Average per Waste Type: ${compositionData.length > 0 ? (totalQuantity / compositionData.length).toFixed(2) : 0}`, 50, yPosition + 45);

      // Footer
      const pageHeight = doc.page.height;
      doc.fontSize(8).font('Helvetica')
         .text('This is a computer-generated report from Smart Waste Management System.', 50, pageHeight - 50, { align: 'center' })
         .text(`Generated on ${new Date().toLocaleString()}`, 50, pageHeight - 35, { align: 'center' });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}