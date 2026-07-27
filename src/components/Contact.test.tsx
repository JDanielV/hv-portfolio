import React from 'react';
import { screen } from '@testing-library/react';
import { renderWithI18n } from '../test-utils/renderWithI18n';
import Contact from './Contact';

test('renders contact details with a mailto link and LinkedIn link', () => {
    renderWithI18n(<Contact />);

    expect(screen.getByRole('heading', { name: 'Contact' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'villaverdepeiro@gmail.com' })).toHaveAttribute(
        'href',
        'mailto:villaverdepeiro@gmail.com'
    );
    expect(screen.getByText('Vancouver BC, Canada')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /LinkedIn/i })).toHaveAttribute(
        'href',
        'https://www.linkedin.com/in/hector-villaverde-9a24019/'
    );
});

test('renders in Spanish when the language is es', async () => {
    renderWithI18n(<Contact />, 'es');

    expect(await screen.findByRole('heading', { name: 'Contacto' })).toBeInTheDocument();
});
