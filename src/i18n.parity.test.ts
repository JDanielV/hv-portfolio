import fs from 'fs';
import path from 'path';

const readTranslations = (locale: string) =>
    JSON.parse(
        fs.readFileSync(
            path.join(__dirname, `../public/locales/${locale}/translation.json`),
            'utf-8'
        )
    );

describe('translation files', () => {
    test('en and es expose the exact same set of keys', () => {
        const en = readTranslations('en');
        const es = readTranslations('es');

        expect(Object.keys(es).sort()).toEqual(Object.keys(en).sort());
    });

    test('no translation value or array item is empty', () => {
        ['en', 'es'].forEach((locale) => {
            const dict = readTranslations(locale);

            Object.values(dict).forEach((value) => {
                if (Array.isArray(value)) {
                    expect(value.length).toBeGreaterThan(0);
                    value.forEach((item) => expect(item).not.toBe(''));
                } else {
                    expect(value).not.toBe('');
                }
            });
        });
    });
});
