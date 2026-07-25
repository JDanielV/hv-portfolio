import React from 'react';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithI18n } from '../test-utils/renderWithI18n';
import Landing from './Landing';

test('renders the hero heading and bio paragraph', () => {
    renderWithI18n(<Landing />);

    expect(screen.getByRole('heading', { name: 'Welcome to my portfolio.' })).toBeInTheDocument();
    expect(
        screen.getByText(/With more than 20 years performing as manufacturers' representative/)
    ).toBeInTheDocument();
});

test('renders all six service needs as list items', () => {
    renderWithI18n(<Landing />);

    [
        'Sales representation and territory development',
        'New customers and account management',
        'Market entry strategies for Canada and Mexico',
        'Distribution channel development',
        'Product sourcing',
        'Commercial consulting',
    ].forEach((need) => {
        expect(screen.getByText(need)).toBeInTheDocument();
    });
});

test('the closing CTA links to the Contact section', () => {
    renderWithI18n(<Landing />);

    expect(screen.getByRole('link', { name: 'have a conversation.' })).toHaveAttribute('href', '#contact');
});

test('does not render the old About section content', () => {
    renderWithI18n(<Landing />);

    expect(screen.queryByText(/I collect basketballs/)).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'About me' })).not.toBeInTheDocument();
});

test('clicking a work gallery photo opens the photo viewer with its caption', () => {
    renderWithI18n(<Landing />);

    fireEvent.click(screen.getByAltText('Tradeshow'));

    expect(screen.getByText('Tradeshow')).toBeInTheDocument();
});
