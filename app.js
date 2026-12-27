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
        var secPerWord = bn ? (Math.random() * 0.5 + 1.0) : (Math.random() * 0.2 + 0.8);
        var typeDelay = Math.round(words * secPerWord * 1000);

        var typingEl = document.getElementById('typing-indicator');
        clearTimeout(botReplyTimer);

        botReplyTimer = setTimeout(function() {
            if (!isBotChat) return;
            typingEl.innerText = '💬 Friend typing...';
            typingEl.classList.remove('hidden');

            botReplyTimer = setTimeout(async function() {
                typingEl.classList.add('hidden');
                if (isBotChat) {
                    if (supabaseClient && currentRoomId) {
                        await supabaseClient.from('chat_messages').insert({
                            room_id: currentRoomId,
                            user_id: currentBot.id,
                            message_type: 'text',
                            message: replyText
                        });
                        await loadRoomHistory(currentRoomId);
                    } else {
                        appendMessage({
                            id: 'bot_' + Date.now(),
                            user_id: currentBot.id,
                            message_type: 'text',
                            message: replyText,
                            created_at: new Date().toISOString()
                        });
                    }
                }
            }, typeDelay);
        }, 1000);
    }
}

async function loadRoomHistory(roomId) {
    if (!supabaseClient) return;
    var res = await supabaseClient.from('chat_messages').select('*').eq('room_id', roomId).order('created_at', { ascending: true });
    var box = document.getElementById('messages-box');
    box.innerHTML = '';
    var msgs = res.data || [];
    for (var i = 0; i < msgs.length; i++) {
        appendMessage(msgs[i]);
    }
}

function appendMessage(msg) {
    var myId = isOpenChatSession ? openChatGuestId : (currentUser ? currentUser.id : openChatGuestId);
    if (msg.deleted_by_users && msg.deleted_by_users.indexOf(myId) !== -1) return;

    var box = document.getElementById('messages-box');
    var oldEl = document.getElementById('msg-' + msg.id);
    if (oldEl) oldEl.remove();

    var isMe = (msg.user_id === myId) || (currentUser && msg.user_id === currentUser.id);
    var timeStr = msg.created_at ? new Date(msg.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : '';
    var editedLabel = (msg.is_edited && !msg.deleted_for_everyone) ? ' (Edited)' : '';

    var wrapper = document.createElement('div');
    wrapper.id = 'msg-' + msg.id;
    wrapper.className = 'flex flex-col ' + (isMe ? 'msg-sent' : 'msg-received');

    var bubble = document.createElement('div');
    bubble.style.cssText = isMe
        ? 'background:#db2777; color:#fff; border-radius:16px 16px 2px 16px; padding:9px 14px; max-width:78%; font-size:14px; word-break:break-word;'
        : 'background:#ffffff; color:#1e293b; border:1px solid #cbd5e1; border-radius:16px 16px 16px 2px; padding:9px 14px; max-width:78%; font-size:14px; word-break:break-word;';

    if (msg.deleted_for_everyone) {
        var sp = document.createElement('span');
        sp.style.cssText = 'font-style:italic; opacity:0.65;';
        sp.innerText = '🚫 এই মেসেজটি মুছে ফেলা হয়েছে';
        bubble.appendChild(sp);
    } else if (msg.message_type === 'voice') {
        var au = document.createElement('audio');
        au.controls = true;
        au.src = msg.message;
        au.style.cssText = 'height:34px; max-width:200px;';
        bubble.appendChild(au);
    } else {
        var dv = document.createElement('div');
        dv.innerText = msg.message || '';
        bubble.appendChild(dv);
    }

    var meta = document.createElement('div');
    meta.style.cssText = 'font-size:10px; opacity:0.75; margin-top:4px; text-align:right;';
    meta.innerText = timeStr + editedLabel;
    bubble.appendChild(meta);
    wrapper.appendChild(bubble);

    if (!msg.deleted_for_everyone && msg.id && String(msg.id).indexOf('temp_') !== 0) {
        var btnStyle = 'background:none; border:none; text-decoration:underline; cursor:pointer; color:#64748b; font-size:10px;';
        var actions = document.createElement('div');
        actions.style.cssText = 'display:flex; gap:8px; margin-top:3px;';
        if (isMe) {
            if (msg.message_type === 'text') {
                var b1 = document.createElement('button'); b1.style.cssText = btnStyle; b1.innerText = 'Edit';
                b1.onclick = function() { editSmsMessage(msg.id, msg.message); };
                actions.appendChild(b1);
            }
            var b2 = document.createElement('button'); b2.style.cssText = btnStyle; b2.innerText = 'Remove for Me';
            b2.onclick = function() { removeSmsForMe(msg.id); };
            actions.appendChild(b2);

            var b3 = document.createElement('button'); b3.style.cssText = btnStyle + 'color:#dc2626;'; b3.innerText = 'Remove for Everyone';
            b3.onclick = function() { removeSmsForEveryone(msg.id); };
            actions.appendChild(b3);
        } else {
            var b4 = document.createElement('button'); b4.style.cssText = btnStyle; b4.innerText = 'Remove for Me';
            b4.onclick = function() { removeSmsForMe(msg.id); };
            actions.appendChild(b4);
        }
        wrapper.appendChild(actions);
    }

    box.appendChild(wrapper);
    box.scrollTop = box.scrollHeight;
}
async function editSmsMessage(msgId, oldText) {
    if (!supabaseClient) return;
    var newText = prompt('মেসেজটি এডিট করুন:', oldText);
    if (!newText || !newText.trim() || newText === oldText) return;
    await supabaseClient.from('chat_messages').update({ message: newText.trim(), is_edited: true }).eq('id', msgId);
    if (isBotChat) loadRoomHistory(currentRoomId);
}

async function removeSmsForMe(msgId) {
    if (!supabaseClient) return;
    var myId = isOpenChatSession ? openChatGuestId : (currentUser ? currentUser.id : openChatGuestId);
    var res = await supabaseClient.from('chat_messages').select('deleted_by_users').eq('id', msgId).single();
    var list = (res.data && res.data.deleted_by_users) ? res.data.deleted_by_users : [];
    list.push(myId);
    await supabaseClient.from('chat_messages').update({ deleted_by_users: list }).eq('id', msgId);
    var target = document.getElementById('msg-' + msgId);
    if (target) target.remove();
}

async function removeSmsForEveryone(msgId) {
    if (!supabaseClient) return;
    await supabaseClient.from('chat_messages').update({ message: '🚫 এই মেসেজটি মুছে ফেলা হয়েছে', deleted_for_everyone: true }).eq('id', msgId);
    if (isBotChat) loadRoomHistory(currentRoomId);
}

async function startVoiceRecording() {
    try {
        var stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(stream);
        audioChunks = [];
        document.getElementById('voice-rec-btn').style.background = '#dc2626';
        document.getElementById('voice-rec-btn').style.color = '#fff';

        mediaRecorder.ondataavailable = function(e) { audioChunks.push(e.data); };
        mediaRecorder.onstop = async function() {
            document.getElementById('voice-rec-btn').style.background = '#f1f5f9';
            document.getElementById('voice-rec-btn').style.color = '#000';
            if (!supabaseClient) return;
            var blob = new Blob(audioChunks, { type: 'audio/webm' });
            var fileName = 'voice_' + Date.now() + '.webm';

            var up = await supabaseClient.storage.from('voice-notes').upload(fileName, blob);
            if (!up.error) {
                var urlData = supabaseClient.storage.from('voice-notes').getPublicUrl(fileName);
                var senderId = isOpenChatSession ? openChatGuestId : (currentUser ? currentUser.id : openChatGuestId);
                await supabaseClient.from('chat_messages').insert({
                    room_id: currentRoomId,
                    user_id: senderId,
                    message_type: 'voice',
                    message: urlData.data.publicUrl
                });
                if (isBotChat) {
                    await loadRoomHistory(currentRoomId);
                    var replyText = getSmartBotReply('voice', currentBot);
                    setTimeout(async function() {
                        await supabaseClient.from('chat_messages').insert({ room_id: currentRoomId, user_id: currentBot.id, message_type: 'text', message: replyText });
                        await loadRoomHistory(currentRoomId);
                    }, 3500);
                }
            }
        };
        mediaRecorder.start();
    } catch (err) {
        alert('ভয়েস পাঠাতে ব্রাউজারে মাইক্রোফোন পারমিশন দিন।');
    }
}

function stopVoiceRecording() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
}

async function openMessengerDashboard() {
    showScreen('messenger-screen');
    if (!supabaseClient || !currentUser) return;
    var res = await supabaseClient.from('rooms').select('*').eq('is_open_chat', false).or('user1_id.eq.' + currentUser.id + ',user2_id.eq.' + currentUser.id).order('updated_at', { ascending: false });
    var listEl = document.getElementById('messenger-chat-list');
    listEl.innerHTML = '';

    var rooms = res.data || [];
    rooms.forEach(function(r) {
        var botObj = BOT_PROFILES.find(function(b) { return b.id === r.bot_id; });
        var title = r.show_name_2 && r.display_name_2 ? r.display_name_2 : (botObj ? 'Anonymous (' + botObj.name + ')' : 'Anonymous Friend');
        var item = document.createElement('div');
        item.style.cssText = 'padding:12px; border-bottom:1px solid #e2e8f0; cursor:pointer; display:flex; justify-content:space-between; align-items:center; background:#fff; border-radius:8px;';
        
        var leftDiv = document.createElement('div');
        var st = document.createElement('strong'); st.style.cssText = 'font-size:14px; display:block;'; st.innerText = '👤 ' + title;
        var sp = document.createElement('span'); sp.style.cssText = 'font-size:11px; color:#64748b;'; sp.innerText = 'পুরনো মেসেজ ও ভয়েস দেখতে ক্লিক করুন';
        leftDiv.appendChild(st); leftDiv.appendChild(sp);

        var rightSpan = document.createElement('span');
        rightSpan.style.cssText = 'color:#db2777; font-size:12px; font-weight:700;';
        rightSpan.innerText = 'Open →';

        item.appendChild(leftDiv); item.appendChild(rightSpan);
        item.onclick = async function() {
            currentRoomId = r.id;
            isOpenChatSession = false;
            if (botObj) { isBotChat = true; currentBot = botObj; }
            else { isBotChat = false; subscribeToRoomEvents(r.id); }
            document.getElementById('partner-label').innerText = '💬 Anonymous';
            document.getElementById('ended-banner').classList.add('hidden');
            document.getElementById('chat-form').classList.remove('hidden');
            showScreen('chat-screen');
            await loadRoomHistory(r.id);
        };
        listEl.appendChild(item);
    });
}

function goBackFromChat() {
    if (currentUser && currentUser.email) openMessengerDashboard();
    else showScreen('home-screen');
}

async function blockUser() {
    if (!currentRoomId) return;
    if (isBotChat) {
        if (supabaseClient) await supabaseClient.from('rooms').update({ status: 'blocked' }).eq('id', currentRoomId);
        isBotChat = false;
        handleChatEnded('ব্লক করা হয়েছে।');
        return;
    }
    var oldRoom = currentRoomId;
    if (supabaseClient) await supabaseClient.rpc('block_and_report_partner', { target_room_id: oldRoom, report_reason: null });
    handleChatEnded('ব্লক করা হয়েছে।');
}

async function openBlockedModal() {
    document.getElementById('blocked-modal').classList.remove('hidden');
    var container = document.getElementById('blocked-items-list');
    container.innerText = 'লোড হচ্ছে...';
    if (!supabaseClient || !currentUser) return;
    var res = await supabaseClient.from('rooms').select('*').eq('status', 'blocked').eq('user1_id', currentUser.id);
    container.innerHTML = '';
    var blockedRooms = res.data || [];
    if (blockedRooms.length === 0) {
        container.innerText = 'কেউ ব্লক লিস্টে নেই।';
        return;
    }
    blockedRooms.forEach(function(r) {
        var botObj = BOT_PROFILES.find(function(b) { return b.id === r.bot_id; });
        var name = botObj ? botObj.name : 'User';
        var row = document.createElement('div');
        row.style.cssText = 'display:flex; justify-content:space-between; align-items:center; background:#f8fafc; padding:8px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:6px;';
        var sp = document.createElement('span'); sp.innerText = name;
        var btn = document.createElement('button');
        btn.style.cssText = 'background:#16a34a; color:#fff; border:none; padding:4px 10px; border-radius:5px; font-size:11px; cursor:pointer;';
        btn.innerText = 'Unblock';
        btn.onclick = async function() {
            await supabaseClient.from('rooms').update({ status: 'active' }).eq('id', r.id);
            openBlockedModal();
        };
        row.appendChild(sp); row.appendChild(btn);
        container.appendChild(row);
    });
}

async function reportUser() {
    if (isBotChat) { isBotChat = false; handleChatEnded('রিপোর্ট ও ব্লক সম্পন্ন হয়েছে।'); return; }
    if (!currentRoomId) return;
    var reason = prompt('রিপোর্ট করার কারণ লিখুন:');
    if (!reason || !reason.trim()) return;
    var oldRoom = currentRoomId;
    if (supabaseClient) await supabaseClient.rpc('block_and_report_partner', { target_room_id: oldRoom, report_reason: reason.trim() });
    handleChatEnded('রিপোর্ট ও ব্লক সম্পন্ন হয়েছে।');
}

async function nextStranger() {
    clearTimeout(botReplyTimer);
    if (isBotChat) { isBotChat = false; currentRoomId = null; startOpenChat(isOpenChatSession); return; }
    if (!currentRoomId) return;
    var oldRoom = currentRoomId; currentRoomId = null;
    if (supabaseClient && isOpenChatSession) await supabaseClient.rpc('end_chat', { target_room_id: oldRoom });
    startOpenChat(isOpenChatSession);
}

function handleChatEnded(reasonText) {
    currentRoomId = null; isBotChat = false;
    document.getElementById('typing-indicator').classList.add('hidden');
    document.getElementById('ended-reason').innerText = reasonText || 'চ্যাটটি শেষ হয়ে গেছে।';
    document.getElementById('chat-form').classList.add('hidden');
    document.getElementById('ended-banner').classList.remove('hidden');
}

function toggleRulesModal(show) {
    var modal = document.getElementById('rules-modal');
    if (show) modal.classList.remove('hidden');
    else modal.classList.add('hidden');
}

window.addEventListener('beforeunload', function() {
    if (supabaseClient && currentRoomId && isOpenChatSession && !isBotChat) supabaseClient.rpc('end_chat', { target_room_id: currentRoomId });
    if (supabaseClient && currentUser) supabaseClient.from('chat_queue').delete().eq('user_id', currentUser.id);
});

(async function initSupabase() {
    if (!window.supabase) return;
    var host = ['obqfrrupxadhsuifvock', 'supabase', 'co'].join('.');
    var key = 'sb_publishable_DXbbWyhjSC3ton65cUsEHg_kOiFpA9z';
    supabaseClient = window.supabase.createClient('https://' + host, key);

