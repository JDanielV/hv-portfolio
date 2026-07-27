import fs from 'fs';
import path from 'path';

test('public/index.html loads Montserrat and has the updated title', () => {
    const html = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf-8');

    expect(html).toContain('fonts.googleapis.com');
    expect(html).toContain('Montserrat');
    expect(html).toContain('<title>Hector Villaverde - Sales &amp; Business Development</title>');
});
