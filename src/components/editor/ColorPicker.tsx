/**
 * Color Picker Panel
 * Controls for customizing tent colors
 */

import { useConfigStore } from '../../store/configStore';
import './ColorPicker.css';

const COLOR_PRESETS = [
  { name: 'Red', value: '#dc3545' },
  { name: 'Blue', value: '#0066cc' },
  { name: 'Green', value: '#28a745' },
  { name: 'Yellow', value: '#ffc107' },
  { name: 'Orange', value: '#fd7e14' },
  { name: 'Purple', value: '#6f42c1' },
  { name: 'Pink', value: '#e83e8c' },
  { name: 'Teal', value: '#20c997' },
  { name: 'White', value: '#ffffff' },
  { name: 'Black', value: '#222222' },
  { name: 'Gray', value: '#888888' },
  { name: 'Navy', value: '#1a3d5c' },
];

export function ColorPicker() {
  const { configuration, updateColors } = useConfigStore();

  if (!configuration) {
    return (
      <div className="color-picker-container">
        <p className="color-picker-placeholder">Create a configuration to edit colors</p>
      </div>
    );
  }

  const handleColorChange = (colorKey: keyof typeof configuration.colors, value: string) => {
    updateColors({
      [colorKey]: value,
    });
  };

  const handlePresetColor = (colorKey: keyof typeof configuration.colors, presetValue: string) => {
    updateColors({
      [colorKey]: presetValue,
    });
  };

  return (
    <div className="color-picker-container">
      <div className="color-section">
        <div className="color-control">
          <label>Outer Fabric</label>
          <div className="color-input-group">
            <input
              type="color"
              value={configuration.colors.outerFabric}
              onChange={(e) => handleColorChange('outerFabric', e.target.value)}
              className="color-input"
            />
            <span className="color-value">{configuration.colors.outerFabric}</span>
          </div>
          <div className="color-presets">
            {COLOR_PRESETS.map((preset) => (
              <button
                key={preset.value}
                className="color-preset"
                style={{ backgroundColor: preset.value }}
                onClick={() => handlePresetColor('outerFabric', preset.value)}
                title={preset.name}
                aria-label={`Set outer fabric to ${preset.name}`}
              />
            ))}
          </div>
        </div>

        <div className="color-control">
          <label>Inner Fabric</label>
          <div className="color-input-group">
            <input
              type="color"
              value={configuration.colors.innerFabric}
              onChange={(e) => handleColorChange('innerFabric', e.target.value)}
              className="color-input"
            />
            <span className="color-value">{configuration.colors.innerFabric}</span>
          </div>
          <div className="color-presets">
            {COLOR_PRESETS.map((preset) => (
              <button
                key={preset.value}
                className="color-preset"
                style={{ backgroundColor: preset.value }}
                onClick={() => handlePresetColor('innerFabric', preset.value)}
                title={preset.name}
                aria-label={`Set inner fabric to ${preset.name}`}
              />
            ))}
          </div>
        </div>

        <div className="color-control">
          <label>Legs</label>
          <div className="color-input-group">
            <input
              type="color"
              value={configuration.colors.legs}
              onChange={(e) => handleColorChange('legs', e.target.value)}
              className="color-input"
            />
            <span className="color-value">{configuration.colors.legs}</span>
          </div>
          <div className="color-presets">
            {COLOR_PRESETS.map((preset) => (
              <button
                key={preset.value}
                className="color-preset"
                style={{ backgroundColor: preset.value }}
                onClick={() => handlePresetColor('legs', preset.value)}
                title={preset.name}
                aria-label={`Set legs to ${preset.name}`}
              />
            ))}
          </div>
        </div>

        <div className="color-control">
          <label>Mechanism</label>
          <div className="color-input-group">
            <input
              type="color"
              value={configuration.colors.mechanism}
              onChange={(e) => handleColorChange('mechanism', e.target.value)}
              className="color-input"
            />
            <span className="color-value">{configuration.colors.mechanism}</span>
          </div>
          <div className="color-presets">
            {COLOR_PRESETS.map((preset) => (
              <button
                key={preset.value}
                className="color-preset"
                style={{ backgroundColor: preset.value }}
                onClick={() => handlePresetColor('mechanism', preset.value)}
                title={preset.name}
                aria-label={`Set mechanism to ${preset.name}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Color Preview */}
      <div className="color-preview-section">
        <label>Color Preview</label>
        <div className="tent-preview">
          <div
            className="tent-preview-part tent-outer"
            style={{ backgroundColor: configuration.colors.outerFabric }}
            title="Outer Fabric"
          />
          <div
            className="tent-preview-part tent-inner"
            style={{ backgroundColor: configuration.colors.innerFabric }}
            title="Inner Fabric"
          />
          <div
            className="tent-preview-part tent-legs"
            style={{ backgroundColor: configuration.colors.legs }}
            title="Legs"
          />
          <div
            className="tent-preview-part tent-mechanism"
            style={{ backgroundColor: configuration.colors.mechanism }}
            title="Mechanism"
          />
        </div>
      </div>
    </div>
  );
}
