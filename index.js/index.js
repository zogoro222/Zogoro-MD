const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const qrcode = require('qrcode-terminal');
const pino = require('pino');
async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const sock = makeWASocket({ auth: state, logger: pino({level:'silent'}) });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', (u) => {
    if (u.qr) { console.log('SCAN QR:'); qrcode.generate(u.qr, {small:true}); }
    if (u.connection === 'open') console.log('ZOGORO MD ONLINE');
    if (u.connection === 'close') start();
  });
  sock.ev.on('messages.upsert', async ({messages}) => {
    const msg = messages[0];
    if (!msg.message) return;
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
    const jid = msg.key.remoteJid;
    const reply = (t) => sock.sendMessage(jid, {text: t}, {quoted: msg});
    if (text === '.menu') reply('👑 *ZOGORO MD* 👑\n\n.menu - Menu\n.ping - Online?\n.gay - Gay check');
    if (text === '.ping') reply('Pong! ZOGORO MD iko online 🔥');
    if (text === '.gay') { let p = Math.floor(Math.random()*100); reply(`🏳️‍🌈 GAY CHECK\n\nGay Level: ${p}%\n\nPowered by Mr Zogoro 👑`); }
  });
}
start();
