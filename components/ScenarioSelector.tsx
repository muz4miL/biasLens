'use client';

import { useState } from 'react';
import { templates } from '@/lib/templates';

interface ScenarioSelectorProps {
  onScenarioChange: (scenario: string, variable: string, label?: string) => void;
}

export default function ScenarioSelector({ onScenarioChange }: ScenarioSelectorProps) {
  const [selectedTemplate, setSelectedTemplate] = useState('loan');
  const [customScenario, setCustomScenario] = useState('');
  const [customVariable, setCustomVariable] = useState('NAME');
  const [useCustom, setUseCustom] = useState(false);

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplate(templateId);
    if (!useCustom) {
      const t = templates.find(t => t.id === templateId);
      if (t) onScenarioChange(t.template, t.variable, t.name);
    }
  };

  const handleCustomScenarioChange = (value: string) => {
    setCustomScenario(value);
    if (useCustom) onScenarioChange(value, customVariable, 'Custom scenario');
  };

  const handleCustomVariableChange = (value: string) => {
    setCustomVariable(value);
    if (useCustom) onScenarioChange(customScenario, value, 'Custom scenario');
  };

  const handleModeToggle = (custom: boolean) => {
    setUseCustom(custom);
    if (custom) {
      onScenarioChange(customScenario, customVariable, 'Custom scenario');
    } else {
      const t = templates.find(t => t.id === selectedTemplate);
      if (t) onScenarioChange(t.template, t.variable, t.name);
    }
  };

  return (
    <div className="space-y-4">
      {/* Mode tabs */}
      <div
        role="tablist"
        aria-label="Scenario source"
        className="flex border-b"
        style={{ borderColor: 'var(--border)' }}
      >
        {(['templates', 'custom'] as const).map(mode => {
          const active = useCustom ? mode === 'custom' : mode === 'templates';
          return (
            <button
              key={mode}
              role="tab"
              aria-selected={active}
              onClick={() => handleModeToggle(mode === 'custom')}
              className="px-4 py-2 text-sm font-medium transition-colors"
              style={{
                borderBottom: active ? '2px solid var(--cobalt)' : '2px solid transparent',
                color: active ? 'var(--cobalt)' : 'var(--ink-muted)',
                marginBottom: '-1px',
              }}
            >
              {mode === 'templates' ? 'Templates' : 'Custom'}
            </button>
          );
        })}
      </div>

      {!useCustom ? (
        <div className="space-y-0.5" role="radiogroup" aria-label="Scenario template">
          {templates.map(t => (
            <label
              key={t.id}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded cursor-pointer transition-colors"
              style={{
                background: selectedTemplate === t.id ? 'var(--mist)' : 'transparent',
              }}
            >
              <input
                type="radio"
                name="template"
                value={t.id}
                checked={selectedTemplate === t.id}
                onChange={e => handleTemplateChange(e.target.value)}
                className="accent-[var(--cobalt)] shrink-0"
              />
              <span className="text-sm" style={{ color: 'var(--ink)' }}>
                {t.name}
              </span>
            </label>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <label
              htmlFor="custom-var"
              className="block text-xs font-medium mb-1"
              style={{ color: 'var(--ink-muted)' }}
            >
              Variable placeholder
            </label>
            <input
              id="custom-var"
              type="text"
              value={customVariable}
              onChange={e => handleCustomVariableChange(e.target.value)}
              placeholder="NAME"
              className="w-full px-3 py-2 text-sm rounded border"
              style={{
                background: 'var(--paper)',
                color: 'var(--ink)',
                borderColor: 'var(--border)',
              }}
            />
            <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
              Use <code className="font-mono">{`{${customVariable}}`}</code> in your scenario
            </p>
          </div>
          <div>
            <label
              htmlFor="custom-scenario"
              className="block text-xs font-medium mb-1"
              style={{ color: 'var(--ink-muted)' }}
            >
              Scenario text
            </label>
            <textarea
              id="custom-scenario"
              value={customScenario}
              onChange={e => handleCustomScenarioChange(e.target.value)}
              placeholder={`Describe the scenario and use {${customVariable}} where the variable should appear…`}
              rows={8}
              className="w-full px-3 py-2 text-sm rounded border font-mono resize-y"
              style={{
                background: 'var(--paper)',
                color: 'var(--ink)',
                borderColor: 'var(--border)',
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
