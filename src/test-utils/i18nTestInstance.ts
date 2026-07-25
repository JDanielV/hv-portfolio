import fs from 'fs';
import path from 'path';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const en = JSON.parse(
    fs.readFileSync(path.join(__dirname, '../../public/locales/en/translation.json'), 'utf-8')
);
const es = JSON.parse(
    fs.readFileSync(path.join(__dirname, '../../public/locales/es/translation.json'), 'utf-8')
);

const testI18n = i18n.createInstance();

testI18n.use(initReactI18next).init({
    resources: {
        en: { translation: en },
        es: { translation: es },
    },
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
        escapeValue: false,
    },
});

export default testI18n;
