var supabaseClient = null;
var currentUser = null, currentRoomId = null, roomSubscription = null, messageSubscription = null, typingTimeout = null;
var nickname = '', partnerNickname = 'Anonymous', authMode = 'signup';
var isBotChat = false, isOpenChatSession = true, botWaitTimer = null, botReplyTimer = null, currentBot = null;
var botChatState = { askedLocation: false };
var mediaRecorder = null, audioChunks = [];
var openChatGuestId = 'guest_' + Math.random().toString(36).substring(2, 15);

var BOT_PROFILES = [
    { id: 'bot_1', name: 'সাইফি', location: 'ময়মনসিংহ সদর', places: 'জয়নুল আবেদিন পার্ক, কৃষি বিশ্ববিদ্যালয়', food: 'মুক্তাগাছার মণ্ডা', job: 'আমি চাকরি করি, একটা প্রাইভেট কোম্পানিতে' },
    { id: 'bot_2', name: 'সেলি', location: 'শেরপুর সদর', places: 'বিরিশিরি, চীনামাটির পাহাড় ও গজনী', food: 'তুলশীমালা চালের ভাত ও বালিশ মিষ্টি', job: 'আমি অনার্সে পড়াশোনা করি' },
    { id: 'bot_3', name: 'রাফি', location: 'জামালপুর সদর', places: 'লাউচাপড়া পাহাড় ও যমুনার চর', food: 'মেলান্দহের ছানার পোলাও', job: 'আমি কাজের সূত্রে বাহিরে আছি' },
    { id: 'bot_4', name: 'তানহা', location: 'নেত্রকোনা সদর', places: 'লেঙ্গুরা পাহাড় ও ডিঙ্গাপোতা হাওর', food: 'গয়ানাথের বালিশ মিষ্টি', job: 'আমি চাকরি করি' },
    { id: 'bot_5', name: 'তানভীর', location: 'পুরান ঢাকা', places: 'লালবাগ কেল্লা ও আহসান মঞ্জিল', food: 'কাচ্চি বিরিয়ানি ও বাকরখানি', job: 'আমি চাকরি করি, একটা প্রাইভেট কোম্পানিতে' },
    { id: 'bot_6', name: 'সাদিয়া', location: 'কিশোরগঞ্জ সদর', places: 'নিকলী ও মিঠামইন হাওর', food: 'অষ্টগ্রামের পনির', job: 'আমি অনার্সে পড়াশোনা করি' },
    { id: 'bot_7', name: 'আরিফ', location: 'টাঙ্গাইল সদর', places: 'মধুপুর জাতীয় উদ্যান ও মহেরা জমিদার বাড়ি', food: 'পোড়াবাড়ির চমচম', job: 'আমি কাজের সূত্রে বাহিরে আছি' },
    { id: 'bot_8', name: 'আদনান', location: 'চট্টগ্রাম সদর', places: 'পতেঙ্গা সমুদ্র সৈকত ও কাপ্তাই লেক', food: 'মেজবানি মাংস ও কালা ভুনা', job: 'আমি চাকরি করি' },
    { id: 'bot_9', name: 'সাবরিনা', location: 'কক্সবাজার সদর', places: 'ইনানী বিচ ও সেন্টমার্টিন দ্বীপ', food: 'সামুদ্রিক কোরাল মাছ ফ্রাই', job: 'আমি কাজের সূত্রে বাহিরে আছি' },
    { id: 'bot_10', name: 'মাহমুদ', location: 'কুমিল্লা সদর', places: 'ময়নামতি শালবন বিহার ও ধর্মসাগর পাড়', food: 'মাতৃভাণ্ডারের রসমালাই', job: 'আমি পড়াশোনা করি' },
    { id: 'bot_11', name: 'জাবের', location: 'সিলেট সদর', places: 'জাফলং, রাতারগুল ও টাঙ্গুয়ার হাওর', food: 'সাতকড়া দিয়ে গরুর মাংস', job: 'আমি চাকরি করি' },
    { id: 'bot_12', name: 'তাহমিনা', location: 'শ্রীমঙ্গল', places: 'লাউয়াছড়া জাতীয় উদ্যান ও মাধবপুর লেক', food: 'সাত রঙের চা', job: 'আমি অনার্সে পড়াশোনা করি' },
    { id: 'bot_13', name: 'তানজিল', location: 'রাজশাহী সদর', places: 'পদ্মার পাড় ও পুঠিয়া রাজবাড়ী', food: 'ফজলি আম ও কালাই রুটি', job: 'আমি চাকরি করি' },
    { id: 'bot_14', name: 'মৌসুমী', location: 'বগুড়া সদর', places: 'মহাস্থানগড় ও পাহাড়পুর', food: 'শেরপুরের দই', job: 'আমি পড়াশোনা করি' },
    { id: 'bot_15', name: 'সোহেল', location: 'খুলনা সদর', places: 'সুন্দরবন ও ষাট গম্বুজ মসজিদ', food: 'চুইঝালের মাংস', job: 'আমি চাকরি করি' },
    { id: 'bot_16', name: 'তানিয়া', location: 'যশোর সদর', places: 'সাগরদাঁড়ি ও ভৈরব নদ', food: 'খেজুরের গুড়ের পাটালি', job: 'আমি অনার্সে পড়াশোনা করি' },
    { id: 'bot_17', name: 'রাহাত', location: 'বরিশাল সদর', places: 'কুয়াকাটা সমুদ্র সৈকত ও পেয়ারা বাজার', food: 'তাজা ইলিশ মাছ', job: 'আমি চাকরি করি' },
    { id: 'bot_18', name: 'তানিম', location: 'রংপুর সদর', places: 'তাজহাট জমিদার বাড়ি ও বাংলাবান্ধা', food: 'হাড়িভাঙ্গা আম', job: 'আমি কাজের সূত্রে বাহিরে আছি' }
];

var currentOnlineUsers = 1545;
setInterval(function() {
    var isComing = Math.random() > 0.45;
    if (isComing) currentOnlineUsers += 80 + Math.floor(Math.random() * 21);
    else currentOnlineUsers -= 50 + Math.floor(Math.random() * 11);
    if (currentOnlineUsers < 1510) currentOnlineUsers = 1595;
    if (currentOnlineUsers > 2400) currentOnlineUsers = 1750;
    var countEl = document.getElementById('online-count');
    if (countEl) countEl.innerText = currentOnlineUsers + '+';
}, 3500);

function isBanglaText(text) {
    return /[\u0980-\u09FF]/.test(text);
}

function getSmartBotReply(userMsg, bot) {
    var t = userMsg.trim().toLowerCase();
    var bn = isBanglaText(userMsg);
    if (/(bot|বট|robot|ai)/i.test(t)) return bn ? "আজব তো! বট হতে যাবো কেন?" : "Ajob to! Bot hote jabo keno?";
    if (/(voice|ভয়েস|কথা বল|audio)/i.test(t)) {
        var arr = bn
            ? ["আমি এখন বাহিরে আছি, বাসায় নেই, ভয়েস দেওয়া যাবে না।", "পাশে লোকজন আছে, এখন ভয়েস দিতে পারবো না।", "আমার একটু ঠান্ডা লাগছে, ভয়েস দিতে পারবো না।"]
            : ["Ami ekhon bahire achi, basay nei, voice deya jabe na.", "Pashe lokjon ache, ekhon voice dite parbo na."];
        return arr[Math.floor(Math.random() * arr.length)];
    }
    if (/^(hi|hello|হাই|হ্যালো|hlw|hy)$/i.test(t)) return bn ? "হ্যালো" : "Hi";
    if (/(কি অবস্থা|ki obostha|kmn acho|কেমন আছ)/i.test(t)) return bn ? "ভালো, তোমার কি অবস্থা?" : "Valo, tomar ki obostha?";
    if (/(কি করো|ki koro|ki korcho|কি কর)/i.test(t)) {
        var list = bn ? ["বসে আছি", "শুয়ে আছি, মোবাইল চালাই", "গেম খেলি", "কথা বলি"] : ["Bose achi", "Shuye achi, mobile chalai", "Game kheli"];
        return list[Math.floor(Math.random() * list.length)];
    }
    if (/(পরিচয়|তুমি কে|tumi ke|tomi ke|নাম কি|nam ki)/i.test(t)) return bn ? "Hi আমি " + bot.name + ", আপনি কে?" : "Hi ami " + bot.name + ", apni ke?";
    if (/(ছাত্র|স্টুডেন্ট|student|চাকরি|job|পেশা|porashona)/i.test(t)) {
        var jobs = ["আমি চাকরি করি, একটা প্রাইভেট কোম্পানিতে", "আমি কাজের সূত্রে বাহিরে আছি", bot.job];
        return jobs[Math.floor(Math.random() * jobs.length)];
    }
    if (/(বাসা কই|basa koi|কোথায় থাক|বাড়ি কই|kothay thako)/i.test(t) && !botChatState.askedLocation) {
        botChatState.askedLocation = true;
        return bn ? "জায়গা দিয়ে কি করবে?" : "Jayga diye ki korbe?";
    }
    if (botChatState.askedLocation && /(বলো|জানতে|এমনি|bolo|please)/i.test(t)) return "আমি " + bot.location + "-এ থাকি। তোমাদের ওখানে কী কী আছে? আমি কি যেতে পারি?";
    if (/(ঘুরছ|জায়গা|খাবার|বিখ্যাত|famous)/i.test(t)) return "আমি " + bot.places + " ঘুরছি আর " + bot.food + " খাইছি। তোমাদের ওখানে কী কী আছে? আমি কি যেতে পারি?";
    return bn ? "তোমাদের ওখানে কী কী আছে? আমি কি যেতে পারি?" : "Tomader okhane ki ki ache? Ami ki jete pari?";
}

function showScreen(screenId) {
    ['home-screen', 'login-screen', 'messenger-screen', 'chat-screen'].forEach(function(id) {
        var node = document.getElementById(id);
        if (node) { node.classList.add('hidden'); node.classList.remove('flex'); }
    });
    var target = document.getElementById(screenId);
    if (target) { target.classList.remove('hidden'); target.classList.add('flex'); }
}

function openAuthScreen(mode) { switchAuthMode(mode); showScreen('login-screen'); }

function switchAuthMode(mode) {
    authMode = mode;
    var nickInput = document.getElementById('auth-nickname'), title = document.getElementById('auth-title'), btn = document.getElementById('auth-submit-btn');
    var tabLogin = document.getElementById('tab-login'), tabSignup = document.getElementById('tab-signup');
    if (mode === 'signup') {
        nickInput.classList.remove('hidden'); title.innerText = 'Create Account'; btn.innerText = 'Sign Up';
        tabSignup.style.background = '#fff'; tabSignup.style.color = '#db2777';
        tabLogin.style.background = 'transparent'; tabLogin.style.color = '#64748b';
    } else {
        nickInput.classList.add('hidden'); title.innerText = 'Account Login'; btn.innerText = 'Login';
        tabLogin.style.background = '#fff'; tabLogin.style.color = '#db2777';
        tabSignup.style.background = 'transparent'; tabSignup.style.color = '#64748b';
    }
}

async function handleAccountAuth(e) {
    e.preventDefault();
    if (!supabaseClient) return alert("সার্ভার লোড হচ্ছে, ২ সেকেন্ড পর আবার চেষ্টা করুন।");
    var email = document.getElementById('auth-email').value.trim(), password = document.getElementById('auth-password').value;
    var inputNick = document.getElementById('auth-nickname').value.trim(), btn = document.getElementById('auth-submit-btn');
    btn.disabled = true; btn.innerText = 'Please wait...';
    if (authMode === 'signup') {
        var res = await supabaseClient.auth.signUp({ email: email, password: password });
        if (res.error) { alert(res.error.message); btn.disabled = false; switchAuthMode('signup'); return; }
        currentUser = res.data.user; nickname = inputNick || email.split('@')[0];
        await saveNicknameToDB(nickname);
    } else {
        var res2 = await supabaseClient.auth.signInWithPassword({ email: email, password: password });
        if (res2.error) { alert(res2.error.message); btn.disabled = false; switchAuthMode('login'); return; }
        currentUser = res2.data.user;
    }
    btn.disabled = false; switchAuthMode(authMode); await loadUserProfile();
}

async function loadUserProfile() {
    if (!supabaseClient || !currentUser) return;
    var res = await supabaseClient.from('profiles').select('nickname').eq('user_id', currentUser.id).maybeSingle();
    if (res.data && res.data.nickname) nickname = res.data.nickname;
    if (nickname) {
        document.getElementById('user-badge').innerText = 'You: ' + nickname;
        document.getElementById('open-nickname').value = nickname;
    }
    if (currentUser.email) {
        document.getElementById('logged-account-info').innerText = '✅ Logged in: ' + currentUser.email;
        document.getElementById('logged-account-info').classList.remove('hidden');
        document.getElementById('logout-btn').classList.remove('hidden');
        document.getElementById('messenger-nav-btn').classList.remove('hidden');
        openMessengerDashboard();
        return;
    }
    showScreen('home-screen');
}

async function saveNicknameToDB(name) {
    if (!supabaseClient || !currentUser || !name) return;
    await supabaseClient.from('profiles').upsert({ user_id: currentUser.id, nickname: name, updated_at: new Date().toISOString() });
}

async function handleLogout() {
    clearTimeout(botWaitTimer); clearTimeout(botReplyTimer); isBotChat = false;
    if (supabaseClient) {
        if (currentRoomId && isOpenChatSession) await supabaseClient.rpc('end_chat', { target_room_id: currentRoomId });
        await supabaseClient.auth.signOut();
        var res = await supabaseClient.auth.signInAnonymously();
        currentUser = res.data ? res.data.user : null;
    }
    currentRoomId = null; nickname = '';
    document.getElementById('logout-btn').classList.add('hidden');
    document.getElementById('messenger-nav-btn').classList.add('hidden');
    document.getElementById('logged-account-info').classList.add('hidden');
    document.getElementById('user-badge').innerText = 'Ready to Chat';
    showScreen('home-screen');
}

async function startOpenChat(openMode) {
    clearTimeout(botWaitTimer); clearTimeout(botReplyTimer); isBotChat = false;
    isOpenChatSession = (openMode !== false);
    if (isOpenChatSession) openChatGuestId = 'guest_' + Math.random().toString(36).substring(2, 15);

    var inputName = document.getElementById('open-nickname').value.trim();
    if (inputName) nickname = inputName;
    else if (!nickname) nickname = 'Anonymous';

    document.getElementById('user-badge').innerText = 'You: ' + nickname;
    if (nickname !== 'Anonymous') saveNicknameToDB(nickname);

    document.getElementById('searching-overlay').classList.remove('hidden');

    if (supabaseClient) {
        listenForRoomMatch();
        var matchRes = await supabaseClient.rpc('find_match');
        if (matchRes.data) {
            document.getElementById('searching-overlay').classList.add('hidden');
            enterChatRoom(matchRes.data);
            return;
        }
    }

    botWaitTimer = setTimeout(async function() {
        document.getElementById('searching-overlay').classList.add('hidden');
        if (!currentRoomId && !isBotChat) {
            if (supabaseClient && currentUser) await supabaseClient.from('chat_queue').delete().eq('user_id', currentUser.id);
            if (supabaseClient && roomSubscription) supabaseClient.removeChannel(roomSubscription);
            await startBotSession();
        }
    }, 1800);
}

async function cancelOpenChatSearch() {
    clearTimeout(botWaitTimer);
    document.getElementById('searching-overlay').classList.add('hidden');
    if (supabaseClient && currentUser) await supabaseClient.from('chat_queue').delete().eq('user_id', currentUser.id);
    if (supabaseClient && roomSubscription) supabaseClient.removeChannel(roomSubscription);
}

async function startBotSession() {
    isBotChat = true;
    botChatState = { askedLocation: false };
    currentBot = BOT_PROFILES[Math.floor(Math.random() * BOT_PROFILES.length)];

    var myId = isOpenChatSession ? openChatGuestId : (currentUser ? currentUser.id : openChatGuestId);

    if (supabaseClient) {
        var ex = await supabaseClient.from('rooms').select('*').eq('user1_id', myId).eq('bot_id', currentBot.id).maybeSingle();
        if (ex.data) {
            currentRoomId = ex.data.id;
        } else {
            var nr = await supabaseClient.from('rooms').insert({ user1_id: myId, user2_id: myId, bot_id: currentBot.id, status: 'active', is_open_chat: isOpenChatSession, show_name_1: false }).select().single();
            currentRoomId = nr.data ? nr.data.id : null;
        }
    }

    partnerNickname = 'Anonymous';
    document.getElementById('partner-label').innerText = '💬 Anonymous';
    document.getElementById('privacy-alert-banner').classList.add('hidden');
    document.getElementById('name-toggle-btn').innerText = 'নিজের নাম দেখান';
    document.getElementById('typing-indicator').classList.add('hidden');
    document.getElementById('ended-banner').classList.add('hidden');
    document.getElementById('chat-form').classList.remove('hidden');
    document.getElementById('messages-box').innerHTML = '';

    showScreen('chat-screen');
    if (supabaseClient && currentRoomId) await loadRoomHistory(currentRoomId);
}

function listenForRoomMatch() {
    if (!supabaseClient) return;
    if (roomSubscription) supabaseClient.removeChannel(roomSubscription);
    roomSubscription = supabaseClient.channel('room-matcher').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'rooms' }, function(payload) {
        var room = payload.new;
        if (room.status === 'active' && !room.bot_id && currentUser && (room.user1_id === currentUser.id || room.user2_id === currentUser.id)) {
            clearTimeout(botWaitTimer);
            document.getElementById('searching-overlay').classList.add('hidden');
            enterChatRoom(room.id);
        }
    }).subscribe();
}

async function enterChatRoom(roomId) {
    if (currentRoomId === roomId) return;
    clearTimeout(botWaitTimer); isBotChat = false; currentRoomId = roomId;
    if (supabaseClient && roomSubscription) supabaseClient.removeChannel(roomSubscription);

    partnerNickname = 'Anonymous';
    document.getElementById('partner-label').innerText = '💬 Anonymous';
    document.getElementById('privacy-alert-banner').classList.add('hidden');
    document.getElementById('name-toggle-btn').innerText = 'নিজের নাম দেখান';
    document.getElementById('typing-indicator').classList.add('hidden');
    document.getElementById('ended-banner').classList.add('hidden');
    document.getElementById('chat-form').classList.remove('hidden');

    showScreen('chat-screen');
    await loadRoomHistory(roomId);
    subscribeToRoomEvents(roomId);
}

async function toggleMyNameVisibility() {
    var banner = document.getElementById('privacy-alert-banner');
    if (banner.classList.contains('hidden')) {
        var nameToShow = nickname !== 'Anonymous' ? nickname : prompt('আপনার যে নামটি প্রকাশ করতে চান তা লিখুন:');
        if (!nameToShow || !nameToShow.trim()) return;
        nickname = nameToShow.trim();
        document.getElementById('user-badge').innerText = 'You: ' + nickname;
        banner.classList.remove('hidden');
        document.getElementById('name-toggle-btn').innerText = 'নাম গোপন করুন';

        if (supabaseClient && currentRoomId) {
            await supabaseClient.from('rooms').update({ show_name_1: true, display_name_1: nickname }).eq('id', currentRoomId);
        }
    } else {
        hideMyNameNow();
    }
}

async function hideMyNameNow() {
    document.getElementById('privacy-alert-banner').classList.add('hidden');
    document.getElementById('name-toggle-btn').innerText = 'নিজের নাম দেখান';
    if (supabaseClient && currentRoomId) {
        await supabaseClient.from('rooms').update({ show_name_1: false, display_name_1: null }).eq('id', currentRoomId);
    }
}

function subscribeToRoomEvents(roomId) {
    if (!supabaseClient) return;
    if (messageSubscription) supabaseClient.removeChannel(messageSubscription);
    messageSubscription = supabaseClient.channel('chat-room-' + roomId)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_messages', filter: 'room_id=eq.' + roomId }, function(payload) {
            document.getElementById('typing-indicator').classList.add('hidden');
            if (payload.new) appendMessage(payload.new);
        })
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rooms', filter: 'id=eq.' + roomId }, function(payload) {
            if (payload.new.status === 'ended') handleChatEnded('বন্ধু চ্যাট থেকে বেরিয়ে গেছেন।');
            if (payload.new.show_name_2 && payload.new.display_name_2) {
                partnerNickname = payload.new.display_name_2;
                document.getElementById('partner-label').innerText = '💬 ' + partnerNickname;
            }
        })
        .on('broadcast', { event: 'typing' }, function(payload) {
            if (currentUser && payload.payload.user_id !== currentUser.id) {
                var typingEl = document.getElementById('typing-indicator');
                typingEl.innerText = '💬 Friend typing...'; typingEl.classList.remove('hidden');
                clearTimeout(typingTimeout); typingTimeout = setTimeout(function() { typingEl.classList.add('hidden'); }, 2000);
            }
        }).subscribe();
}

function handleTyping() {
    if (!supabaseClient || !messageSubscription || !currentRoomId || isBotChat || !currentUser) return;
    messageSubscription.send({ type: 'broadcast', event: 'typing', payload: { user_id: currentUser.id } });
}

function containsLink(text) {
    var dPattern = new RegExp('(\\.com|\\.net|\\.org|\\.xyz|\\.io|\\.bd|\\.me|\\.in|\\.info|\\.biz|\\.top|\\.online|\\.site|\\.club|\\.live|www\\.|t\\.me|wa\\.me|fb\\.com|:\\/\\/)', 'i');
    return dPattern.test(text) ? 'নিরাপত্তার স্বার্থে চ্যাটে কোনো লিংক পাঠানো নিষিদ্ধ!' : null;
}

async function sendMessage(e) {
    e.preventDefault();
    var input = document.getElementById('message-input');
    var text = input.value.trim();
    if (!text || (!currentRoomId && !isBotChat)) return;
    var blockWarning = containsLink(text);
    if (blockWarning) { alert('🚫 ' + blockWarning); return; }
    input.value = '';

    var senderId = isOpenChatSession ? openChatGuestId : (currentUser ? currentUser.id : openChatGuestId);

    appendMessage({
        id: 'temp_' + Date.now(),
        user_id: senderId,
        message_type: 'text',
        message: text,
        created_at: new Date().toISOString()
    });

    if (supabaseClient && currentRoomId) {
        await supabaseClient.from('chat_messages').insert({
            room_id: currentRoomId,
            user_id: senderId,
            message_type: 'text',
            message: text
        });
        await supabaseClient.from('rooms').update({ updated_at: new Date().toISOString() }).eq('id', currentRoomId);
        if (isBotChat) await loadRoomHistory(currentRoomId);
    }

    if (isBotChat) {
        var replyText = getSmartBotReply(text, currentBot);
        var words = replyText.trim().split(/\s+/).length;
        var bn = isBanglaText(replyText);

