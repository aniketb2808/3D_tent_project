/**
 * Text Editor Panel
 * Controls for editing selected text element
 */

import { useConfigStore } from '../../store/configStore';
import type { TextElement } from '../../types';
import './TextEditor.css';

export function TextEditor() {
  const { configuration, ui, updateElement } = useConfigStore();

  // Find selected element if it's a text element
  const selectedElement = configuration?.elements.find(
    (el) => el.id === ui.editor.selectedElementId && el.type === 'text'
  ) as TextElement | undefined;

  if (!selectedElement) {
    return (
      <div className="text-editor-container">
        <p className="text-editor-placeholder">Select a text element to edit</p>
      </div>
    );
  }

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    updateElement(selectedElement.id, {
      content: e.target.value,
    });
  };

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateElement(selectedElement.id, {
      style: {
        ...selectedElement.style,
        color: e.target.value,
      },
    });
  };

  const handleFontSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateElement(selectedElement.id, {
      style: {
        ...selectedElement.style,
        fontSize: parseInt(e.target.value),
      },
    });
  };

  const handleFontFamilyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateElement(selectedElement.id, {
      style: {
        ...selectedElement.style,
        fontFamily: e.target.value,
      },
    });
  };

  const handleFontWeightChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateElement(selectedElement.id, {
      style: {
        ...selectedElement.style,
        fontWeight: e.target.value as 'normal' | 'bold',
      },
    });
  };

  const handleRotationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateElement(selectedElement.id, {
      style: {
        ...selectedElement.style,
        rotation: parseInt(e.target.value),
      },
    });
  };

  return (
    <div className="text-editor-container">
      <div className="editor-section">
        <label>Text Content</label>
        <textarea
          value={selectedElement.content}
          onChange={handleContentChange}
          placeholder="Enter text..."
          rows={3}
          className="editor-textarea"
        />
      </div>

      <div className="editor-section">
        <label>Font Family</label>
        <select
          value={selectedElement.style.fontFamily}
          onChange={handleFontFamilyChange}
          className="editor-select"
        >
          <option>Arial</option>
          <option>Helvetica</option>
          <option>Times New Roman</option>
          <option>Courier New</option>
          <option>Verdana</option>
          <option>Georgia</option>
          <option>Comic Sans MS</option>
        </select>
      </div>

      <div className="editor-row">
        <div className="editor-section">
          <label>Font Size</label>
          <div className="editor-input-group">
            <input
              type="range"
              min="8"
              max="72"
              value={selectedElement.style.fontSize}
              onChange={handleFontSizeChange}
              className="editor-range"
            />
            <span className="editor-value">{selectedElement.style.fontSize}px</span>
          </div>
        </div>

        <div className="editor-section">
          <label>Weight</label>
          <select
            value={selectedElement.style.fontWeight}
            onChange={handleFontWeightChange}
            className="editor-select"
          >
            <option value="normal">Normal</option>
            <option value="bold">Bold</option>
          </select>
        </div>
      </div>

      <div className="editor-row">
        <div className="editor-section">
          <label>Color</label>
          <div className="editor-color-group">
            <input
              type="color"
              value={selectedElement.style.color}
              onChange={handleColorChange}
              className="editor-color"
            />
            <span className="editor-color-value">{selectedElement.style.color}</span>
          </div>
        </div>

        <div className="editor-section">
          <label>Rotation</label>
          <div className="editor-input-group">
            <input
              type="range"
              min="0"
              max="360"
              value={selectedElement.style.rotation}
              onChange={handleRotationChange}
              className="editor-range"
            />
            <span className="editor-value">{selectedElement.style.rotation}°</span>
          </div>
        </div>
      </div>

      <div className="editor-preview">
        <label>Preview</label>
        <div
          className="text-preview"
          style={{
            fontFamily: selectedElement.style.fontFamily,
            fontSize: `${selectedElement.style.fontSize}px`,
            fontWeight: selectedElement.style.fontWeight,
            color: selectedElement.style.color,
            transform: `rotate(${selectedElement.style.rotation}deg)`,
          }}
        >
          {selectedElement.content || 'Preview text'}
        </div>
      </div>
    </div>
  );
}
