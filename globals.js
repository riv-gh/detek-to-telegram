import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
    currentGitBranch,
    isMasterGitBranchOrNotFound,
    getFilesInFolderByMask,
    getBoolEnv,
    getRequireEnv,
    getEnv,
} from './helpersFunctions.js';

//проверяем передан ли аргументом путь к .env файлу
const argEnvFile = process.argv[2] ?? null;
//pm2 start detek.js --name d2t-name -- .env.name

//определяем есть ли отдельный .env.* файл для текущей ветки
const branchName = currentGitBranch();
let branchEnvFile = `.env.${branchName}`;
if (!fs.existsSync(branchEnvFile)) {
    branchEnvFile = (!fs.existsSync('.env.test')) ? '.env.test' : '.env';
    // если не существует тестового файла то попробовать загрузить обычный файл
}

// если передан аргументом путь к .env файлу, то использовать его, иначе проверяем ветку
// в случае если ветка не master/main то использовать .env.test (или .env.<branch>)
const envFile = argEnvFile ?? (isMasterGitBranchOrNotFound(branchName) ? '.env' : branchEnvFile);

if (!fs.existsSync(envFile)) {
    const envFileList = getFilesInFolderByMask('./', /^\.env/)
    throw Error(`Подходящий .env файл не найден!\nСписок доступных .env.* файлов:\n${envFileList.join('\n')}\n`);
}

dotenv.config({ path: envFile });

const TELEGRAM_BOT_TOKEN = getRequireEnv('TELEGRAM_BOT_TOKEN');

const CHAT_ID = getRequireEnv('CHAT_ID');

const DEFAULT_CITY = 'м. Київ';
const CITY = getEnv('CITY', DEFAULT_CITY);
const STREET = getRequireEnv('STREET');
const HOUSE = getRequireEnv('HOUSE');

const APPEND_WEEK_DAYS = getBoolEnv('APPEND_WEEK_DAYS');

const SEND_EMPTY_SHUTDOWN_DAY = getBoolEnv('SEND_EMPTY_SHUTDOWN_DAY');

const USE_CUSTOM_STYLING = getBoolEnv('USE_CUSTOM_STYLING');

const BROWSER_EXECUTABLE_PATH = getEnv('BROWSER_EXECUTABLE_PATH', null);


let customStyleText = '';
if (USE_CUSTOM_STYLING) {
    const customStylePath = path.resolve(
        path.dirname(fileURLToPath(import.meta.url)),
        'customPageStyle.css'
    )
    if (fs.existsSync(customStylePath)) {
        customStyleText = fs.readFileSync(customStylePath, 'utf-8');
    }
    else {
        console.warn('Custom style file not found at:', customStylePath);
    }
}  
const CUSTOM_STYLE_TEXT = customStyleText;

const PHOTO_WHITE_BORDER_SIZE = 20;
const TYPE_DELAY = 120;

const DETEK_LINK = 'https://www.dtek-kem.com.ua/ua/shutdowns';
const DETEK_KREM_LINK = getEnv('DTEK_LINK', 'https://www.dtek-krem.com.ua/ua/shutdowns');

const UPDATE_DATE_SPLITTER = 'Дата оновлення інформації – ';

const HIDE_INFO_TEXT_ARRAY = [
    `У разі відсутності світла у зоні, що гарантує його наявність (на графіку – білий колір), оформіть заявку нижче.\n`,
    `Просимо перевірити інформацію через 15 хвилин, саме стільки часу потрібно для оновлення даних на сайті.`,
    `\n\nУвага!\nГрафіки стабілізаційних відключень не діють. Час відновлення світла може змінюватись відповідно до ситуації в енергосистемі та команд НЕК Укренерго`,
];

const SHUTDOWN_TEXT = `За вашою адресою в даний момент відсутня електроенергія`

const PREFIX_EMOJI = {
    NOT_SHUTDOWN: '✅ ',
    SHUTDOWN: '❌ ',
    LIGHTNING: '⚡ ',
}

const DEFAULT_PREVIOUS_DATA = {
    lastUpdateDate: '00:00 00.00.0000',
    thisStartUpdateDate: '00:00 00.00.0000',
    lastTextInfo: '',
    lastMessageId: 0,
    lastStateClassLists:['', '']
};

const PREVIOUS_DATA_FILE = argEnvFile ? `_prevData[${argEnvFile}].json` : '_prevData.json';

export {
    TELEGRAM_BOT_TOKEN,
    CHAT_ID, 
    DEFAULT_CITY,
    CITY,
    STREET,
    HOUSE,
    APPEND_WEEK_DAYS,
    SEND_EMPTY_SHUTDOWN_DAY,
    USE_CUSTOM_STYLING,
    CUSTOM_STYLE_TEXT,
    PHOTO_WHITE_BORDER_SIZE,
    TYPE_DELAY,
    DETEK_LINK,
    DETEK_KREM_LINK,
    UPDATE_DATE_SPLITTER,
    HIDE_INFO_TEXT_ARRAY,
    SHUTDOWN_TEXT,
    PREFIX_EMOJI,
    BROWSER_EXECUTABLE_PATH,
    DEFAULT_PREVIOUS_DATA,
    PREVIOUS_DATA_FILE
};
