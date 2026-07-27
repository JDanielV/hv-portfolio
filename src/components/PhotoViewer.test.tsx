import React from 'react';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithI18n } from '../test-utils/renderWithI18n';
import PhotoViewer from './PhotoViewer';

test('renders a translated close button label', async () => {
    renderWithI18n(
        <PhotoViewer img={{ img: 'test.jpg', description: 'Test photo' }} handleClosePhotoViewer={() => {}} />,
        'es'
    );

    expect(await screen.findByAltText('Cerrar')).toBeInTheDocument();
});

test('clicking the overlay outside the image closes the viewer', () => {
    const handleClosePhotoViewer = jest.fn();
    const { container } = renderWithI18n(
        <PhotoViewer img={{ img: 'test.jpg', description: 'Test photo' }} handleClosePhotoViewer={handleClosePhotoViewer} />
    );

    const overlay = container.querySelector('.photo-viewer__overlay');
    expect(overlay).not.toBeNull();
    fireEvent.click(overlay as Element);

    expect(handleClosePhotoViewer).toHaveBeenCalledTimes(1);
});

test('clicking inside the image/caption area does not close the viewer', () => {
    const handleClosePhotoViewer = jest.fn();
    renderWithI18n(
        <PhotoViewer img={{ img: 'test.jpg', description: 'Test photo' }} handleClosePhotoViewer={handleClosePhotoViewer} />
    );

    fireEvent.click(screen.getByText('Test photo'));

    expect(handleClosePhotoViewer).not.toHaveBeenCalled();
});
