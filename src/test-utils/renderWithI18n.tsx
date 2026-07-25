import React from 'react';
import { render, RenderResult } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import testI18n from './i18nTestInstance';

export function renderWithI18n(ui: React.ReactElement, lng: 'en' | 'es' = 'en'): RenderResult {
    testI18n.changeLanguage(lng);
    return render(<I18nextProvider i18n={testI18n}>{ui}</I18nextProvider>);
}
