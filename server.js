const TelegramBot = require('node-telegram-bot-api');
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// ТОКЕН БОТА (ЭТОТ УЖЕ РАБОЧИЙ)
const BOT_TOKEN = '8288181937:AAGuGHV3S5BnNXTUAQKIJqhbo-Pyn0KR2tI';

const DATA_FILE = path.join(__dirname, 'bot-data.json');
let userChatIds = {};

if (fs.existsSync(DATA_FILE)) {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    userChatIds = JSON.parse(data);
  } catch (error) {
    console.error('Ошибка загрузки данных:', error);
  }
}

function saveData() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(userChatIds, null, 2));
  } catch (error) {
    console.error('Ошибка сохранения данных:', error);
  }
}

const bot = new TelegramBot(BOT_TOKEN, { polling: true });
const app = express();
app.use(cors());
app.use(express.json());

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const firstName = msg.from.first_name || 'Пациент';
  
  bot.sendMessage(
    chatId,
    `👋 Здравствуйте, ${firstName}!\n\n` +
    `Я бот платформы «Окулус-Фельдшер».\n\n` +
    `📱 Для подключения отправьте команду:\n` +
    `/connect ВАШ_НОМЕР_ТЕЛЕФОНА\n\n` +
    `Например: /connect +79991234567`
  );
});

bot.onText(/\/connect (.+)/, (msg, match) => {
  const chatId = msg.chat.id;
  const phone = match[1].trim();
  const firstName = msg.from.first_name || 'Пациент';
  
  userChatIds[phone] = {
    chatId: chatId,
    firstName: firstName,
    connectedAt: new Date().toISOString()
  };
  
  saveData();
  
  bot.sendMessage(
    chatId,
    `✅ Номер ${phone} успешно привязан!\n\nТеперь вы будете получать уведомления.`
  );
});

bot.onText(/\/status/, (msg) => {
  const chatId = msg.chat.id;
  let connectedPhone = null;
  
  for (const [phone, data] of Object.entries(userChatIds)) {
    if (data.chatId === chatId) {
      connectedPhone = phone;
      break;
    }
  }
  
  if (connectedPhone) {
    bot.sendMessage(chatId, `✅ Подключен с номером: ${connectedPhone}`);
  } else {
    bot.sendMessage(chatId, `❌ Не подключен. Используйте /connect`);
  }
});

bot.onText(/\/help/, (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(
    chatId,
    `/start - начало работы\n/connect НОМЕР - подключить номер\n/status - проверить статус\n/help - помощь`
  );
});

app.post('/api/send-notification', (req, res) => {
  const { phone, message } = req.body;
  
  if (!phone || !message) {
    return res.status(400).json({ error: 'Не указан телефон или сообщение' });
  }
  
  const userData = userChatIds[phone];
  
  if (!userData) {
    return res.status(404).json({ error: 'Пользователь не найден' });
  }
  
  bot.sendMessage(userData.chatId, message)
    .then(() => {
      res.json({ success: true });
    })
    .catch((error) => {
      res.status(500).json({ error: 'Ошибка отправки' });
    });
});

app.post('/api/check-connection', (req, res) => {
  const { phone } = req.body;
  
  if (!phone) {
    return res.status(400).json({ error: 'Не указан телефон' });
  }
  
  const isConnected = !!userChatIds[phone];
  
  res.json({ 
    connected: isConnected,
    userData: isConnected ? userChatIds[phone] : null
  });
});

app.post('/api/test-notification', (req, res) => {
  const { phone } = req.body;
  
  if (!phone) {
    return res.status(400).json({ error: 'Не указан телефон' });
  }
  
  const userData = userChatIds[phone];
  
  if (!userData) {
    return res.status(404).json({ error: 'Пользователь не найден' });
  }
  
  bot.sendMessage(userData.chatId, '🔔 Тестовое уведомление! Связь работает.')
    .then(() => {
      res.json({ success: true });
    })
    .catch((error) => {
      res.status(500).json({ error: 'Ошибка отправки' });
    });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`\n✅ Telegram бот запущен на порту ${PORT}`);
  console.log(`🤖 Бот: @oculus_feldsher_bot`);
  console.log(`👥 Подключено: ${Object.keys(userChatIds).length}\n`);
});