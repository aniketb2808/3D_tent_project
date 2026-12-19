/**
 * PDF Export Service
 * Handles generation of configuration PDF for production/order records
 * Uses jsPDF for PDF generation
 */

import type { PDFExportData } from '../types';
import { jsPDF } from 'jspdf';

export interface IPdfService {
  generatePDF(data: PDFExportData): Promise<Blob>;
  downloadPDF(data: PDFExportData, filename?: string): void;
}

class PdfService implements IPdfService {
  /**
   * Generate a PDF from configuration data
   * Returns a Blob that can be downloaded or uploaded
   */
  async generatePDF(data: PDFExportData): Promise<Blob> {
    try {
      const doc = new jsPDF();
      let yPosition = 20;
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 15;
      const contentWidth = pageWidth - 2 * margin;

      // Set up fonts
      doc.setFont('helvetica');

      // Header
      doc.setFontSize(20);
      doc.text('Custom Tent Configuration', margin, yPosition);
      yPosition += 15;

      // Order information
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Order Date: ${data.timestamp.toLocaleDateString()}`, margin, yPosition);
      yPosition += 7;
      doc.text(`Configuration ID: ${data.configuration.id}`, margin, yPosition);
      yPosition += 15;

      // Product details
      doc.setTextColor(0);
      doc.setFontSize(12);
      doc.text('Product Details', margin, yPosition);
      yPosition += 8;

      doc.setFontSize(10);
      doc.setTextColor(60);
      doc.text(`Variant: ${data.configuration.variantId}`, margin, yPosition);
      yPosition += 6;

      // Colors section
      doc.setTextColor(0);
      doc.setFontSize(11);
      yPosition += 3;
      doc.text('Colors', margin, yPosition);
      yPosition += 8;

      doc.setFontSize(9);
      doc.setTextColor(60);
      doc.text(`Outer Fabric: ${data.configuration.colors.outerFabric}`, margin, yPosition);
      yPosition += 6;
      doc.text(`Inner Fabric: ${data.configuration.colors.innerFabric}`, margin, yPosition);
      yPosition += 6;
      doc.text(`Legs: ${data.configuration.colors.legs}`, margin, yPosition);
      yPosition += 6;
      doc.text(`Mechanism: ${data.configuration.colors.mechanism}`, margin, yPosition);
      yPosition += 12;

      // Customization elements
      if (data.configuration.elements.length > 0) {
        doc.setTextColor(0);
        doc.setFontSize(11);
        doc.text('Customizations', margin, yPosition);
        yPosition += 8;

        doc.setFontSize(9);
        doc.setTextColor(60);

        data.configuration.elements.forEach((element, index) => {
          if (element.type === 'text') {
            doc.text(
              `${index + 1}. Text: "${element.content}"`,
              margin + 5,
              yPosition
            );
            yPosition += 5;
            doc.setFontSize(8);
            doc.setTextColor(100);
            doc.text(
              `Font: ${element.style.fontFamily} (${element.style.fontSize}pt)`,
              margin + 10,
              yPosition
            );
            yPosition += 5;
            doc.setTextColor(60);
            doc.setFontSize(9);
          } else if (element.type === 'image') {
            doc.text(`${index + 1}. Image`, margin + 5, yPosition);
            yPosition += 5;
          }
        });

        yPosition += 5;
      }

      // Pricing section
      doc.setTextColor(0);
      doc.setFontSize(11);
      doc.text('Pricing Breakdown', margin, yPosition);
      yPosition += 8;

      doc.setFontSize(9);
      doc.setTextColor(60);

      const pricing = data.pricing.breakdown;
      doc.text(`Base Price: $${pricing.basePrice.toFixed(2)}`, margin, yPosition);
      yPosition += 6;

      if (pricing.customizationCosts.text && pricing.customizationCosts.text > 0) {
        doc.text(
          `Text Customization: $${pricing.customizationCosts.text.toFixed(2)}`,
          margin,
          yPosition
        );
        yPosition += 6;
      }

      if (pricing.customizationCosts.images && pricing.customizationCosts.images > 0) {
        doc.text(
          `Image Customization: $${pricing.customizationCosts.images.toFixed(2)}`,
          margin,
          yPosition
        );
        yPosition += 6;
      }

      if (
        pricing.customizationCosts.colorChanges &&
        pricing.customizationCosts.colorChanges > 0
      ) {
        doc.text(
          `Color Changes: $${pricing.customizationCosts.colorChanges.toFixed(2)}`,
          margin,
          yPosition
        );
        yPosition += 6;
      }

      yPosition += 3;
      doc.setTextColor(0);
      doc.setFontSize(10);
      doc.text(`Subtotal: $${pricing.subtotal.toFixed(2)}`, margin, yPosition);
      yPosition += 6;

      if (pricing.tax) {
        doc.text(`Tax: $${pricing.tax.toFixed(2)}`, margin, yPosition);
        yPosition += 6;
      }

      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text(`Total: $${pricing.total.toFixed(2)}`, margin, yPosition);
      yPosition += 15;

      // Add images if available
      if (data.images.canvas2D) {
        this.addImageToPdf(doc, data.images.canvas2D, '2D Design', margin, yPosition, contentWidth);
        yPosition += 65;
      }

      if (data.images.preview3D) {
        // Add new page if needed
        if (yPosition > 150) {
          doc.addPage();
          yPosition = 20;
        }
        this.addImageToPdf(
          doc,
          data.images.preview3D,
          '3D Preview',
          margin,
          yPosition,
          contentWidth
        );
      }

      return doc.output('blob');
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw new Error('Failed to generate PDF');
    }
  }

  /**
   * Download PDF directly to user's computer
   */
  downloadPDF(data: PDFExportData, filename = 'tent-configuration.pdf'): void {
    this.generatePDF(data).then((blob) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    });
  }

  /**
   * Helper to add image to PDF document
   */
  private addImageToPdf(
    doc: jsPDF,
    imageData: string,
    label: string,
    x: number,
    y: number,
    width: number
  ): void {
    doc.setFontSize(10);
    doc.setTextColor(0);
    doc.text(label, x, y);

    // Calculate image dimensions to fit width
    const imgHeight = 50;
    try {
      doc.addImage(imageData, 'PNG', x, y + 5, width, imgHeight);
    } catch (error) {
      console.error('Error adding image to PDF:', error);
      doc.text('(Image preview unavailable)', x, y + 20);
    }
  }
}

// Export singleton instance
export const pdfService = new PdfService();
