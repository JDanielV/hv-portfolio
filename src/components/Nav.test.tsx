import React from 'react';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithI18n } from '../test-utils/renderWithI18n';
import Nav from './Nav';

test('renders English nav labels by default and switches to Spanish on toggle click', async () => {
    renderWithI18n(<Nav />);

    expect(screen.getByRole('link', { name: 'Work' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Contact' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'ES' }));

    expect(await screen.findByRole('link', { name: 'Trabajo' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Contacto' })).toBeInTheDocument();
});

test('marks the active language button and updates it on click', async () => {
    renderWithI18n(<Nav />);

    expect(screen.getByRole('button', { name: 'EN' })).toHaveClass('nav__lang-btn_active');
    expect(screen.getByRole('button', { name: 'ES' })).not.toHaveClass('nav__lang-btn_active');

    fireEvent.click(screen.getByRole('button', { name: 'ES' }));

    expect(await screen.findByRole('button', { name: 'ES' })).toHaveClass('nav__lang-btn_active');
});
