const SUPABASE_URL = 'https://' + ['obqfrrupxadhsuifvock', 'supabase', 'co'].join('.');
const SUPABASE_KEY = 'sb_publishable_DXbbWyhjSC3ton65cUsEHg_kOiFpA9z';
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let currentUser = null, currentRoomId = null, roomSubscription = null, messageSubscription = null, typingTimeout = null;
let nickname = '', partnerNickname = 'Friend', authMode = 'signup';
let isBotChat = false, botWaitTimer = null, botReplyTimer = null, currentBot = null, botStep = 0;

const GIRL_NAMES = ['Sumaiya','Tania','Nusrat','Mim','Sadiya','Jannat','Farhana','Lamia','Riya','Mitu','Nadia','Sabina','Tasfia','Anika','Mahi','Priya','Keya','Faria','Sonia','Sharmin','Ayesha','Nila','Tumpa','Rima','Puja','Mousumi','Bristy','Shila','Lima','Ritu','Hena','Dola','Kona','Mina','Runa','Liza','Shanta','Bithi','Nipa','Roksana'];
const BOY_NAMES = ['Rafi','Siam','Tanvir','Mahim','Nayeem','Sajib','Arif','Shakil','Fahim','Imran','Rana','Hasan','Sohel','Rubel','Mehedi','Tamim','Asif','Ridoy','Sagor','Biplob','Jony','Rony','Sumon','Mamun','Tariq','Nabil','Sabbir','Rashed','Parvez','Faruk','Kamrul','Mizan','Alamin','Ripon','Masud','Jewel','Babu','Litton','Milon','Polash'];
const SURNAMES = ['', ' Islam', ' Akter', ' Ahmed', ' Khan', ' Rahman'];
const CITIES = ['Dhaka','Chittagong','Sylhet','Rajshahi','Khulna','Barisal','Comilla','Mymensingh','Sherpur','Gazipur','Narayanganj','Bogra','Rangpur','Jessore','Tangail','Feni','Noakhali','Coxs Bazar','Pabna','Kushtia','Dinajpur','Narsingdi','Chandpur','Brahmanbaria','Jamalpur','Kishoreganj','Netrokona','Faridpur','Madaripur','Gopalganj','Satkhira','Bagerhat','Jhenaidah','Magura','Natore','Sirajganj','Naogaon','Chapainawabganj','Thakurgaon','Panchagarh'];

const BOT_PROFILES = [];
for (let i = 0; i < 6; i++) {
    GIRL_NAMES.forEach((n, idx) => BOT_PROFILES.push({ name: n + SURNAMES[i], gender: 'girl', city: CITIES[(idx + i) % CITIES.length] }));
    BOY_NAMES.forEach((n, idx) => BOT_PROFILES.push({ name: n + SURNAMES[i], gender: 'boy', city: CITIES[(idx + i + 5) % CITIES.length] }));
}

let currentOnlineUsers = 1545;
setInterval(() => {
    const isComing = Math.random() > 0.45;
    if (isComing) currentOnlineUsers += 80 + Math.floor(Math.random() * 21);
    else currentOnlineUsers -= 50 + Math.floor(Math.random() * 11);
    if (currentOnlineUsers < 1510) currentOnlineUsers = 1595;
    if (currentOnlineUsers > 2400) currentOnlineUsers = 1750;
    const el = document.getElementById('online-count');
    if (el) el.innerText = currentOnlineUsers + '+';
}, 3500);

function getSmartBotReply(userMsg, bot) {
    const t = userMsg.trim().toLowerCase();

    if (/\bvallo\b/i.test(t)) return "Haha 'valo' hobe 😄";
    if (/\btomi\b|\btmi\b/i.test(t)) return "Ota 'tumi' hobe 😂";
    if (/\bkamon\b/i.test(t)) return "Banan 'kemon' hobe 😅";
    if (/\baco\b|\baso\b/i.test(t)) return "Ota 'acho' hobe 😆";
    if (/\bkothai\b/i.test(t)) return "Banan 'kothay' hobe 😄";

    if (/(salam|সালাম|assalam)/i.test(t)) return 'Walaikum Assalam, kemon acho?';
    if (/(good morning|gm|সকাল)/i.test(t)) return 'Good morning! Ki korcho?';
    if (/(good night|gn|শুভ রাত্রি|ghum)/i.test(t)) return 'Good night, valo theko.';
    if (/^(hi|hello|হাই|হ্যালো|hlw|hy|oi)$/i.test(t)) return 'Hi, kemon acho?';

    if (/(vallo|valo|bhalo|ভালো|fine|alhamdulillah)/i.test(t) && /(apni|tumi|tomi|tmi|kemon|kamon|kmn)/i.test(t)) return 'Valo achi, basa kothay?';
    if (/(kemon|kamon|kmn)/i.test(t) && /(acho|aco|aso|achen|tumi|tomi|tmi|apni)/i.test(t)) return 'Alhamdulillah valo, tumi?';
    if (/^(vallo|valo|bhalo|ভালো|achi|aci|asi|good|fine|alhamdulillah)$/i.test(t)) return 'Valo, basa kon jelay?';

    if (/(boy|girl|chele|meye|ছেলে|মেয়ে|gender)/i.test(t)) return bot.gender === 'girl' ? 'Ami meye, tumi?' : 'Ami chele, tumi?';
    if (/(nam|name|নাম|ke tumi|ke tomi)/i.test(t)) return 'Ami ' + bot.name + ', tumi?';
    if (/(age|boyos|বয়স)/i.test(t)) return 'Amar 21, tomar koto?';
    if (/(kothay|kothai|বাসা|bari|from|জেলা|thako|thaken)/i.test(t)) return 'Ami ' + bot.city + ' thaki.';
    if (/(ki koro|ki korcho|ki korso|porashona|student|job)/i.test(t)) return 'Honours e pori, tumi?';
    if (/(single|bf|gf|prem|love)/i.test(t)) return 'Single achi, tumi ki?';
    if (/(bot|বট|robot|ai|fake|manush)/i.test(t)) return 'Na vai, manush e!';
    if (/(number|fb|facebook|imo|whatsapp|insta)/i.test(t)) return 'Ekhanei golpo kori cholo.';
    if (/(khabar|kheyecho|kheyeso|ভাত|khawa)/i.test(t)) return 'Ha kheyechi, tumi kheyecho?';
    if (/(mon kharap|sad|ekla|bore)/i.test(t)) return 'Keno, ki hoyeche bolo?';
    if (/(bye|allah hafez|বাই|tata)/i.test(t)) return 'Accha bye, valo theko.';
    if (/^(hmm|হুম|ok|okay|আচ্ছা|accha)$/i.test(t)) return 'Hmm, tarpor ki khobor?';
    if (/^(na|না|no|nai)$/i.test(t)) return 'Accha, problem nai.';
    if (/^(ha|হ্যাঁ|yes|ji)$/i.test(t)) return 'Besh valo to!';

    botStep++;
    if (botStep === 1) return 'Tomar basa kon jelay?';
    if (botStep === 2) return 'Ami ' + bot.city + ' theke bolchi.';
    if (botStep === 3) return 'Tumi ki porashona koro?';
    if (botStep === 4) return 'Free time ki koro?';
    return 'Hmm, tarpor bolo?';
}
async function initAuth() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (session && session.user) {
        currentUser = session.user;
        await loadUserProfile();
    } else {
        const { data } = await supabaseClient.auth.signInAnonymously();
        if (data && data.user) currentUser = data.user;
        showScreen('home-screen');
    }
}

function openAuthScreen(mode) { switchAuthMode(mode); showScreen('login-screen'); }

function switchAuthMode(mode) {
    authMode = mode;
    const nickInput = document.getElementById('auth-nickname'), title = document.getElementById('auth-title'), btn = document.getElementById('auth-submit-btn');
    const tabLogin = document.getElementById('tab-login'), tabSignup = document.getElementById('tab-signup');
    if (mode === 'signup') {
        nickInput.classList.remove('hidden'); title.innerText = 'Create Account'; btn.innerText = 'Sign Up';
        tabSignup.className = 'flex-1 py-2 rounded-lg bg-white text-pink-600 shadow-sm'; tabLogin.className = 'flex-1 py-2 rounded-lg text-slate-500';
    } else {
        nickInput.classList.add('hidden'); title.innerText = 'Account Login'; btn.innerText = 'Login';
        tabLogin.className = 'flex-1 py-2 rounded-lg bg-white text-pink-600 shadow-sm'; tabSignup.className = 'flex-1 py-2 rounded-lg text-slate-500';
    }
}

async function handleAccountAuth(e) {
    e.preventDefault();
    const email = document.getElementById('auth-email').value.trim(), password = document.getElementById('auth-password').value;
    const inputNick = document.getElementById('auth-nickname').value.trim(), btn = document.getElementById('auth-submit-btn');
    btn.disabled = true; btn.innerText = 'Please wait...';
    if (authMode === 'signup') {
        const { data, error } = await supabaseClient.auth.signUp({ email, password });
        if (error) { alert(error.message); btn.disabled = false; switchAuthMode('signup'); return; }
        currentUser = data.user; nickname = inputNick || email.split('@')[0]; await saveNicknameToDB(nickname);
    } else {
        const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
        if (error) { alert(error.message); btn.disabled = false; switchAuthMode('login'); return; }
        currentUser = data.user;
    }
    btn.disabled = false; switchAuthMode(authMode); await loadUserProfile();
}

async function loadUserProfile() {
    const { data: profile } = await supabaseClient.from('profiles').select('nickname').eq('user_id', currentUser.id).maybeSingle();
    if (profile && profile.nickname) nickname = profile.nickname;
    if (nickname) {
        document.getElementById('user-badge').innerText = 'You: ' + nickname;
        document.getElementById('open-nickname').value = nickname;
    }
    if (currentUser.email) {
        document.getElementById('logged-account-info').innerText = '✅ Logged in: ' + currentUser.email;
        document.getElementById('logged-account-info').classList.remove('hidden');
        document.getElementById('logout-btn').classList.remove('hidden');
    }
    showScreen('home-screen');
}

async function saveNicknameToDB(name) {
    if (!currentUser || !name) return;
    await supabaseClient.from('profiles').upsert({ user_id: currentUser.id, nickname: name, updated_at: new Date().toISOString() });
}

async function handleLogout() {
    clearTimeout(botWaitTimer); clearTimeout(botReplyTimer); isBotChat = false;
    if (currentRoomId) await supabaseClient.rpc('end_chat', { target_room_id: currentRoomId });
    await supabaseClient.auth.signOut();
    const { data } = await supabaseClient.auth.signInAnonymously();
    currentUser = data ? data.user : null; currentRoomId = null; nickname = '';
    document.getElementById('logout-btn').classList.add('hidden');
    document.getElementById('logged-account-info').classList.add('hidden');
    document.getElementById('user-badge').innerText = 'Ready to Chat';
    showScreen('home-screen');
}

function showScreen(screenId) {
    ['home-screen', 'login-screen', 'chat-screen'].forEach(id => {
        const el = document.getElementById(id); el.classList.add('hidden'); el.classList.remove('flex');
    });
    const target = document.getElementById(screenId); target.classList.remove('hidden'); target.classList.add('flex');
}

async function startOpenChat() {
    clearTimeout(botWaitTimer); clearTimeout(botReplyTimer); isBotChat = false;
    const inputName = document.getElementById('open-nickname').value.trim();
    if (inputName) nickname = inputName;
    else if (!nickname) nickname = 'Friend #' + Math.floor(100 + Math.random() * 900);
    document.getElementById('user-badge').innerText = 'You: ' + nickname;
    await saveNicknameToDB(nickname);

    listenForRoomMatch();
    const { data: roomId } = await supabaseClient.rpc('find_match');
    if (roomId) { enterChatRoom(roomId); return; }

    botWaitTimer = setTimeout(async () => {
        if (!currentRoomId && !isBotChat) {
            if (currentUser) await supabaseClient.from('chat_queue').delete().eq('user_id', currentUser.id);
            if (roomSubscription) supabaseClient.removeChannel(roomSubscription);
            startBotSession();
        }
    }, 1800);
}

function startBotSession() {
    isBotChat = true; botStep = 0;
    currentBot = BOT_PROFILES[Math.floor(Math.random() * BOT_PROFILES.length)];
    partnerNickname = currentBot.name.trim();
    document.getElementById('partner-label').innerText = '💬 ' + nickname + ' ↔ ' + partnerNickname;
    document.getElementById('typing-indicator').classList.add('hidden');
    document.getElementById('messages-box').innerHTML = '<div class="text-center text-xs text-slate-500 my-2">🎉 Apni (<b>' + nickname + '</b>) ebong <b>' + partnerNickname + '</b> connect hoyechen!</div>';
    document.getElementById('ended-banner').classList.add('hidden');
    document.getElementById('chat-form').classList.remove('hidden');
    showScreen('chat-screen');

    const el = document.getElementById('typing-indicator');
    setTimeout(() => {
        if (!isBotChat) return;
        el.innerText = partnerNickname + ' typing...'; el.classList.remove('hidden');
        botReplyTimer = setTimeout(() => {
            el.classList.add('hidden');
            if (isBotChat) appendMessage({ user_id: 'bot', message: 'Hi, kemon acho?' });
        }, 5000);
    }, 3000);
}
function listenForRoomMatch() {
    if (roomSubscription) supabaseClient.removeChannel(roomSubscription);
    roomSubscription = supabaseClient.channel('room-matcher').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'rooms' }, payload => {
        const room = payload.new;
        if (room.status === 'active' && currentUser && (room.user1_id === currentUser.id || room.user2_id === currentUser.id)) {
            clearTimeout(botWaitTimer); enterChatRoom(room.id);
        }
    }).subscribe();
}

async function fetchPartnerNickname(roomId) {
    const { data: roomData } = await supabaseClient.from('rooms').select('user1_id, user2_id').eq('id', roomId).single();
    if (!roomData) return 'Friend';
    const partnerId = roomData.user1_id === currentUser.id ? roomData.user2_id : roomData.user1_id;
    const { data: profile } = await supabaseClient.from('profiles').select('nickname').eq('user_id', partnerId).maybeSingle();
    return (profile && profile.nickname) ? profile.nickname : 'Friend #' + partnerId.slice(0, 4);
}

async function enterChatRoom(roomId) {
    if (currentRoomId === roomId) return;
    clearTimeout(botWaitTimer); isBotChat = false; currentRoomId = roomId;
    if (roomSubscription) supabaseClient.removeChannel(roomSubscription);
    partnerNickname = await fetchPartnerNickname(roomId);
    document.getElementById('partner-label').innerText = '💬 ' + nickname + ' ↔ ' + partnerNickname;
    document.getElementById('typing-indicator').classList.add('hidden');
    document.getElementById('messages-box').innerHTML = '<div class="text-center text-xs text-slate-500 my-2">🎉 Apni (<b>' + nickname + '</b>) ebong <b>' + partnerNickname + '</b> connect hoyechen!</div>';
    document.getElementById('ended-banner').classList.add('hidden');
    document.getElementById('chat-form').classList.remove('hidden');
    showScreen('chat-screen'); subscribeToRoomEvents(roomId);
}

function subscribeToRoomEvents(roomId) {
    if (messageSubscription) supabaseClient.removeChannel(messageSubscription);
    messageSubscription = supabaseClient.channel('chat-room-' + roomId)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: 'room_id=eq.' + roomId }, payload => {
            document.getElementById('typing-indicator').classList.add('hidden');
            appendMessage(payload.new);
        })
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rooms', filter: 'id=eq.' + roomId }, payload => {
            if (payload.new.status === 'ended') handleChatEnded('বন্ধু চ্যাট থেকে বেরিয়ে গেছেন।');
        })
        .on('broadcast', { event: 'typing' }, payload => {
            if (payload.payload.user_id !== currentUser.id) {
                const el = document.getElementById('typing-indicator');
                el.innerText = partnerNickname + ' typing...'; el.classList.remove('hidden');
                clearTimeout(typingTimeout); typingTimeout = setTimeout(() => el.classList.add('hidden'), 2000);
            }
        }).subscribe();
}

function handleTyping() {
    if (!messageSubscription || !currentRoomId || isBotChat) return;
    messageSubscription.send({ type: 'broadcast', event: 'typing', payload: { user_id: currentUser.id } });
}

function containsLink(text) {
    const dPattern = new RegExp('(\\.com|\\.net|\\.org|\\.xyz|\\.io|\\.bd|\\.me|\\.in|\\.info|\\.biz|\\.top|\\.online|\\.site|\\.club|\\.live|www\\.|t\\.me|wa\\.me|fb\\.com|:\\/\\/)', 'i');
    return dPattern.test(text) ? 'নিরাপত্তার স্বার্থে চ্যাটে কোনো লিংক পাঠানো নিষিদ্ধ!' : null;
}

async function sendMessage(e) {
    e.preventDefault();
    const input = document.getElementById('message-input');
    const text = input.value.trim();
    if (!text || (!currentRoomId && !isBotChat)) return;
    const blockWarning = containsLink(text);
    if (blockWarning) { alert('🚫 ' + blockWarning); return; }
    input.value = '';

    if (isBotChat) {
        appendMessage({ user_id: currentUser.id, message: text });
        const el = document.getElementById('typing-indicator');
        clearTimeout(botReplyTimer);

        const readDelay = 3000 + Math.floor(Math.random() * 2000);
        const typeDelay = 7000 + Math.floor(Math.random() * 8000);

        botReplyTimer = setTimeout(() => {
            if (!isBotChat) return;
            el.innerText = partnerNickname + ' typing...';
            el.classList.remove('hidden');

            botReplyTimer = setTimeout(() => {
                el.classList.add('hidden');
                if (isBotChat) appendMessage({ user_id: 'bot', message: getSmartBotReply(text, currentBot) });
            }, typeDelay);
        }, readDelay);
        return;
    }

    const { error } = await supabaseClient.from('chat_messages').insert({ room_id: currentRoomId, user_id: currentUser.id, message: text });
    if (error) alert('মেসেজ যায়নি: ' + error.message);
}

function appendMessage(msg) {
    const box = document.getElementById('messages-box');
    const isMe = currentUser && msg.user_id === currentUser.id;
    const wrapper = document.createElement('div');
    wrapper.className = 'flex flex-col ' + (isMe ? 'items-end' : 'items-start');
    const nameTag = document.createElement('span');
    nameTag.className = 'text-[10px] text-slate-400 mb-0.5 px-1 font-medium';
    nameTag.innerText = isMe ? nickname : partnerNickname;
    const bubble = document.createElement('div');
    bubble.className = 'max-w-[75%] px-4 py-2 rounded-2xl text-sm ' + (isMe ? 'bg-pink-500 text-white rounded-br-none' : 'bg-white border border-slate-200 rounded-bl-none');
    bubble.innerText = msg.message || '';
    wrapper.appendChild(nameTag); wrapper.appendChild(bubble); box.appendChild(wrapper); box.scrollTop = box.scrollHeight;
}

async function blockUser() {
    if (isBotChat) { isBotChat = false; handleChatEnded(partnerNickname + '-কে ব্লক করা হয়েছে।'); return; }
    if (!currentRoomId) return;
    const oldRoom = currentRoomId;
    await supabaseClient.rpc('block_and_report_partner', { target_room_id: oldRoom, report_reason: null });
    handleChatEnded(partnerNickname + '-কে ব্লক করা হয়েছে।');
}

async function reportUser() {
    if (isBotChat) { isBotChat = false; handleChatEnded('রিপোর্ট ও ব্লক সম্পন্ন হয়েছে।'); return; }
    if (!currentRoomId) return;
    const reason = prompt(partnerNickname + '-কে রিপোর্ট করার কারণ লিখুন:');
    if (!reason || !reason.trim()) return;
    const oldRoom = currentRoomId;
    await supabaseClient.rpc('block_and_report_partner', { target_room_id: oldRoom, report_reason: reason.trim() });
    handleChatEnded('রিপোর্ট ও ব্লক সম্পন্ন হয়েছে।');
}

async function nextStranger() {
    clearTimeout(botReplyTimer);
    if (isBotChat) { isBotChat = false; startOpenChat(); return; }
    if (!currentRoomId) return;
    const oldRoom = currentRoomId; currentRoomId = null;
    await supabaseClient.rpc('end_chat', { target_room_id: oldRoom });
    startOpenChat();
}

function handleChatEnded(reasonText) {
    currentRoomId = null; isBotChat = false;
    document.getElementById('typing-indicator').classList.add('hidden');
    document.getElementById('ended-reason').innerText = reasonText || 'চ্যাটটি শেষ হয়ে গেছে।';
    document.getElementById('chat-form').classList.add('hidden');
    document.getElementById('ended-banner').classList.remove('hidden');
}

window.addEventListener('beforeunload', () => {
    if (currentRoomId) supabaseClient.rpc('end_chat', { target_room_id: currentRoomId });
    if (currentUser) supabaseClient.from('chat_queue').delete().eq('user_id', currentUser.id);
});

initAuth();
let botLang = 'banglish';

const oldStartBot = startBotSession;
startBotSession = function() {
    botLang = 'banglish';
    oldStartBot();
};

const oldGetReply = getSmartBotReply;
getSmartBotReply = function(userMsg, bot) {
    const t = userMsg.trim().toLowerCase();

    // বাংলায় লিখতে বললে মোড পরিবর্তন
    if (/(bangla|বাংলা)/i.test(t) && /(lekho|likho|kotha|bolo|লেখো|লিখো|কথা|বলো)/i.test(t)) {
        botLang = 'bangla';
        return 'আচ্ছা, এখন থেকে বাংলাতেই কথা বলব। কেমন আছো?';
    }
    // বাংলিশে লিখতে বললে মোড পরিবর্তন
    if (/(banglish|english|ইংরেজি)/i.test(t) && /(lekho|likho|kotha|bolo|লেখো|লিখো|কথা|বলো)/i.test(t)) {
        botLang = 'banglish';
        return 'Accha, ekhon theke Banglish ei kotha bolbo.';
    }

    const reply = oldGetReply(userMsg, bot);

    // বাংলা মোড চালু থাকলে উত্তরগুলো বাংলায় দেখাবে
    if (botLang === 'bangla') {
        const map = {
            'Hi, kemon acho?': 'হাই, কেমন আছো?',
            'Walaikum Assalam, kemon acho?': 'ওয়ালাইকুম আসসালাম, কেমন আছো?',
            'Good morning! Ki korcho?': 'শুভ সকাল! কী করছো?',
            'Good night, valo theko.': 'শুভ রাত্রি, ভালো থেকো।',
            'Valo achi, basa kothay?': 'ভালো আছি, বাসা কোথায়?',
            'Alhamdulillah valo, tumi?': 'আলহামদুলিল্লাহ ভালো, তুমি?',
            'Valo, basa kon jelay?': 'ভালো, বাসা কোন জেলায়?',
            'Ami meye, tumi?': 'আমি মেয়ে, তুমি?',
            'Ami chele, tumi?': 'আমি ছেলে, তুমি?',
            'Amar 21, tomar koto?': 'আমার বয়স ২১, তোমার কত?',
            'Honours e pori, tumi?': 'অনার্সে পড়ি, তুমি?',
            'Single achi, tumi ki?': 'সিঙ্গেল আছি, তুমি কী?',
            'Na vai, manush e!': 'না ভাই, মানুষই!',
            'Ekhanei golpo kori cholo.': 'এখানেই গল্প করি চলো।',
            'Ha kheyechi, tumi kheyecho?': 'হ্যাঁ খেয়েছি, তুমি খেয়েছো?',
            'Keno, ki hoyeche bolo?': 'কেন, কী হয়েছে বলো?',
            'Accha bye, valo theko.': 'আচ্ছা বাই, ভালো থেকো।',
            'Hmm, tarpor ki khobor?': 'হুম, তারপর কী খবর?',
            'Accha, problem nai.': 'আচ্ছা, সমস্যা নেই।',
            'Besh valo to!': 'বেশ ভালো তো!',
            'Tomar basa kon jelay?': 'তোমার বাসা কোন জেলায়?',
            'Tumi ki porashona koro?': 'তুমি কি পড়াশোনা করো?',
            'Free time ki koro?': 'ফ্রি টাইমে কী করো?',
            'Hmm, tarpor bolo?': 'হুম, তারপর বলো?'
        };
        if (map[reply]) return map[reply];
        if (reply.startsWith('Ami ') && reply.endsWith(' thaki.')) return 'আমি ' + bot.city + ' থাকি।';
        if (reply.startsWith('Ami ') && reply.endsWith(' theke bolchi.')) return 'আমি ' + bot.city + ' থেকে বলছি।';
        if (reply.startsWith('Ami ') && reply.endsWith(', tumi?')) return 'আমি ' + bot.name + ', তুমি?';
    }

    return reply;
};

