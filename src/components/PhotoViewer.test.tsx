import React from 'react';
import { screen } from '@testing-library/react';
import { renderWithI18n } from '../test-utils/renderWithI18n';
import PhotoViewer from './PhotoViewer';

test('renders a translated close button label', async () => {
    renderWithI18n(
        <PhotoViewer img={{ img: 'test.jpg', description: 'Test photo' }} handleClosePhotoViewer={() => {}} />,
        'es'
    );

    expect(await screen.findByAltText('Cerrar')).toBeInTheDocument();
});
