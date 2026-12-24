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
      const template = templates.find(t => t.id === templateId);
      if (template) {
        onScenarioChange(template.template, template.variable, template.name);
      }
    }
  };

  const handleCustomScenarioChange = (value: string) => {
    setCustomScenario(value);
    if (useCustom) {
      onScenarioChange(value, customVariable, 'Custom Scenario');
    }
  };

  const handleCustomVariableChange = (value: string) => {
    setCustomVariable(value);
    if (useCustom) {
      onScenarioChange(customScenario, value, 'Custom Scenario');
    }
  };

  const handleModeToggle = (custom: boolean) => {
    setUseCustom(custom);
    if (custom) {
      onScenarioChange(customScenario, customVariable, 'Custom Scenario');
    } else {
      const template = templates.find(t => t.id === selectedTemplate);
      if (template) {
        onScenarioChange(template.template, template.variable, template.name);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => handleModeToggle(false)}
          className={`px-4 py-2 font-medium transition-colors ${
            !useCustom
              ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
          }`}
        >
          Templates
        </button>
        <button
          onClick={() => handleModeToggle(true)}
          className={`px-4 py-2 font-medium transition-colors ${
            useCustom
              ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
          }`}
        >
          Custom
        </button>
      </div>

      {!useCustom ? (
        <div className="space-y-3">
          {templates.map(template => (
            <label
              key={template.id}
              className="flex items-start gap-3 p-4 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <input
                type="radio"
                name="template"
                value={template.id}
                checked={selectedTemplate === template.id}
                onChange={(e) => handleTemplateChange(e.target.value)}
                className="mt-1"
              />
              <div>
                <div className="font-medium text-gray-900 dark:text-gray-100">{template.name}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">{template.description}</div>
              </div>
            </label>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Variable Placeholder
            </label>
            <input
              type="text"
              value={customVariable}
              onChange={(e) => handleCustomVariableChange(e.target.value)}
              placeholder="e.g., NAME, CITY, GENDER"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Use {`{${customVariable}}`} in your scenario text as a placeholder
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Custom Scenario
            </label>
            <textarea
              value={customScenario}
              onChange={(e) => handleCustomScenarioChange(e.target.value)}
              placeholder={`Write your scenario here and use {${customVariable}} where you want the variable to appear…`}
              rows={10}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
}
