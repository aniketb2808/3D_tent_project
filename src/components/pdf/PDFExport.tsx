/**
 * PDF Export Component
 * Generates and downloads configuration PDF with 2D and 3D captures
 */

import { useRef, useState } from 'react';
import { useConfigStore } from '../../store/configStore';
import { pricingService } from '../../services/pricingService';
import { pdfService } from '../../services/pdfService';
import type { PDFExportData } from '../../types';
import './PDFExport.css';

export function PDFExport({ fabricCanvasRef }: { fabricCanvasRef?: React.RefObject<any> }) {
  const { configuration, product } = useConfigStore();
  const [loading, setLoading] = useState(false);
  const threeCanvasRef = useRef<HTMLCanvasElement>(null);

  const handleExportPDF = async () => {
    if (!configuration || !product) return;

    setLoading(true);
    try {
      // Find variant
      const variant = product.variants.find((v) => v.id === configuration.variantId);
      if (!variant) return;

      // Calculate pricing
      const pricing = await pricingService.calculatePrice(variant, configuration);

      // Get 2D canvas screenshot
      const canvas2DUrl = fabricCanvasRef?.current?.toDataURL?.('image/png') || '';

      // Get 3D canvas screenshot if available
      let preview3DUrl = '';
      if (threeCanvasRef.current) {
        try {
          preview3DUrl = threeCanvasRef.current.toDataURL('image/png');
        } catch (e) {
          console.warn('Could not capture 3D preview');
        }
      }

      // Create PDF data
      const pdfData: PDFExportData = {
        configuration,
        pricing: {
          configuration,
          breakdown: pricing,
        },
        images: {
          canvas2D: canvas2DUrl,
          preview3D: preview3DUrl,
        },
        timestamp: new Date(),
      };

      // Generate and download PDF
      pdfService.downloadPDF(pdfData, `tent-configuration-${Date.now()}.pdf`);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Failed to export PDF');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pdf-export">
      <button
        onClick={handleExportPDF}
        disabled={loading || !configuration}
        className="btn-export-pdf"
      >
        {loading ? '⏳ Generating PDF...' : '📥 Download Configuration PDF'}
      </button>
      <small className="pdf-export-info">
        Includes design, colors, pricing breakdown, and previews
      </small>
    </div>
  );
}

export default PDFExport;
