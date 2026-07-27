import React from 'react';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithI18n } from '../test-utils/renderWithI18n';
import Work from './Work';

test('renders the translated intro paragraph and heading in Spanish', async () => {
    renderWithI18n(<Work handleImgClick={() => {}} />, 'es');

    expect(await screen.findByRole('heading', { name: 'Mi trabajo' })).toBeInTheDocument();
    expect(
        screen.getByText(/Este álbum es un recuento de algunos de los productos/)
    ).toBeInTheDocument();
});

test('forwards a click on a gallery photo to handleImgClick', () => {
    const handleImgClick = jest.fn();
    renderWithI18n(<Work handleImgClick={handleImgClick} />);

    fireEvent.click(screen.getByAltText('Tradeshow'));

    expect(handleImgClick).toHaveBeenCalledTimes(1);
});
