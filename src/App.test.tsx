import React from 'react';
import { screen } from '@testing-library/react';
import { renderWithI18n } from './test-utils/renderWithI18n';
import App from './App';

test('renders the nav and hero heading', () => {
    renderWithI18n(<App />);

    expect(screen.getByRole('link', { name: 'Work' })).toBeInTheDocument();
    expect(screen.getByText('Welcome to my portfolio.')).toBeInTheDocument();
});
