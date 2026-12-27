var supabaseClient = null;
var currentUser = null, currentRoomId = null, roomSubscription = null, messageSubscription = null, typingTimeout = null;
var nickname = '', partnerNickname = 'Anonymous', authMode = 'signup';
var isBotChat = false, isOpenChatSession = true, botWaitTimer = null, botReplyTimer = null, currentBot = null;
var botChatState = { askedLocation: false };
var mediaRecorder = null, audioChunks = new Array();
var openChatGuestId = 'guest_' + Math.random().toString(36).substring(2, 15);

function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
        for (var k in attrs) {
            if (k === 'style') node.style.cssText = attrs[k];
            else if (k === 'className') node.className = attrs[k];
            else if (k.indexOf('on') === 0) node.addEventListener(k.substring(2).toLowerCase(), attrs[k]);
            else node.setAttribute(k, attrs[k]);
        }
    }
    if (children) {
        if (!Array.isArray(children)) children = new Array(children);
        children.forEach(function(c) {
            if (typeof c === 'string') node.appendChild(document.createTextNode(c));
            else if (c) node.appendChild(c);
        });
    }
    return node;
}

function buildAllScreens() {
    var root = document.getElementById('root');
    if (!root) return;
    root.innerHTML = '';

    var header = el('header', null, new Array(
        el('div', { className: 'brand' }, new Array(
            el('span', { style: 'font-size:24px;' }, '💗'),
            el('div', null, new Array(
                el('h1', null, 'Two Friends'),
                el('span', { id: 'user-badge' }, 'Ready to Chat')
            ))
        )),
        el('div', { className: 'nav-right' }, new Array(
            el('span', { className: 'online-pill' }, new Array(
                el('span', { className: 'pulse-dot' }),
                el('span', { id: 'online-count' }, '1545+'),
                ' Online'
            )),
            el('button', { id: 'messenger-nav-btn', className: 'btn-nav hidden', onClick: openMessengerDashboard }, '💬 Chats'),
            el('button', { id: 'logout-btn', className: 'btn-nav exit hidden', onClick: handleLogout }, 'Exit')
        ))
    ));

    var homeScreen = el('div', { id: 'home-screen', className: 'center-screen' }, new Array(
        el('div', { className: 'card' }, new Array(
            el('div', { style: 'font-size:38px; margin-bottom:8px;' }, '💬'),
            el('h2', null, 'Start Open Chat'),
            el('p', { className: 'desc' }, 'কোনো অ্যাকাউন্ট ছাড়াই ১ ক্লিকেই অচেনা বন্ধুর সাথে সরাসরি লাইভ চ্যাট শুরু করুন।'),
            el('input', { id: 'open-nickname', className: 'input-box', type: 'text', placeholder: 'আপনার ডাকনাম (ঐচ্ছিক - ডিফল্ট Anonymous)' }),
            el('button', { className: 'btn-pink', onClick: function() { startOpenChat(true); } }, '🚀 Start Open Chat Now'),
            el('p', { id: 'logged-account-info', className: 'hidden', style: 'color:#16a34a; font-size:12px; font-weight:600; margin-top:10px;' }),
            el('div', { className: 'auth-footer' }, new Array(
                'স্থায়ী অ্যাকাউন্ট চান? ',
                el('button', { className: 'link-btn', onClick: function() { openAuthScreen('signup'); } }, 'Sign Up'),
                ' | ',
                el('button', { className: 'link-btn', onClick: function() { openAuthScreen('login'); } }, 'Login'),
                ' | ',
                el('button', { className: 'link-btn', onClick: function() { toggleRulesModal(true); } }, 'Rules')
            ))
        ))
    ));

    var loginForm = el('form', { onSubmit: handleAccountAuth }, new Array(
        el('input', { id: 'auth-nickname', className: 'input-box', type: 'text', placeholder: 'আপনার নাম / ডাকনাম' }),
        el('input', { id: 'auth-email', className: 'input-box', type: 'email', required: 'true', placeholder: 'ইমেইল ঠিকানা' }),
        el('input', { id: 'auth-password', className: 'input-box', type: 'password', required: 'true', placeholder: 'পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)' }),
        el('button', { id: 'auth-submit-btn', className: 'btn-pink', type: 'submit' }, 'Sign Up')
    ));

    var loginScreen = el('div', { id: 'login-screen', className: 'center-screen hidden' }, new Array(
        el('div', { className: 'card' }, new Array(
            el('div', { className: 'tab-bar' }, new Array(
                el('button', { id: 'tab-signup', style: 'background:#fff; color:#db2777;', onClick: function() { switchAuthMode('signup'); } }, 'Sign Up'),
                el('button', { id: 'tab-login', style: 'background:transparent; color:#64748b;', onClick: function() { switchAuthMode('login'); } }, 'Login')
            )),
            el('h2', { id: 'auth-title' }, 'Create Account'),
            loginForm,
            el('button', { className: 'link-btn', style: 'margin-top:14px; display:inline-block;', onClick: function() { showScreen('home-screen'); } }, '← ফিরে যান (Open Chat)')
        ))
    ));

    var messengerScreen = el('div', { id: 'messenger-screen', className: 'app-panel hidden' }, new Array(
        el('div', { className: 'sub-header' }, new Array(
            el('strong', { style: 'font-size:14px;' }, '💬 আপনার সেভ করা চ্যাটসমূহ'),
            el('div', { style: 'display:flex; gap:6px;' }, new Array(
                el('button', { className: 'btn-sm pink', onClick: function() { startOpenChat(false); } }, '+ নতুন চ্যাট'),
                el('button', { className: 'btn-sm', onClick: openBlockedModal }, '🚫 ব্লক লিস্ট'),
                el('button', { className: 'btn-sm', onClick: function() { showScreen('home-screen'); } }, 'হোম')
            ))
        )),
        el('div', { id: 'messenger-chat-list' })
    ));

    var voiceBtn = el('button', { type: 'button', id: 'voice-rec-btn', title: 'চেপে ধরে ভয়েস রেকর্ড করুন' }, '🎤');
    voiceBtn.addEventListener('mousedown', startVoiceRecording);
    voiceBtn.addEventListener('mouseup', stopVoiceRecording);
    voiceBtn.addEventListener('touchstart', function(e) { e.preventDefault(); startVoiceRecording(); });
    voiceBtn.addEventListener('touchend', function(e) { e.preventDefault(); stopVoiceRecording(); });

    var chatScreen = el('div', { id: 'chat-screen', className: 'app-panel hidden' }, new Array(
        el('div', { className: 'sub-header', style: 'background:#fff;' }, new Array(
            el('div', { style: 'display:flex; align-items:center; gap:8px;' }, new Array(
                el('button', { className: 'btn-sm', onClick: goBackFromChat }, '←'),
                el('div', null, new Array(
                    el('div', { id: 'partner-label', style: 'font-weight:700; font-size:14px;' }, '💬 Anonymous'),
                    el('div', { id: 'typing-indicator', className: 'hidden', style: 'font-size:11px; color:#db2777; font-weight:600;' }, '💬 Friend typing...')
                ))
            )),
            el('div', { style: 'display:flex; gap:5px; flex-wrap:wrap;' }, new Array(
                el('button', { id: 'name-toggle-btn', className: 'btn-sm', onClick: toggleMyNameVisibility }, 'নিজের নাম দেখান'),
                el('button', { className: 'btn-sm red', onClick: blockUser }, '🚫 Block'),
                el('button', { className: 'btn-sm amber', onClick: reportUser }, '🚩 Report'),
                el('button', { className: 'btn-sm blue', onClick: nextStranger }, 'Next ⏭')
            ))
        )),
        el('div', { id: 'privacy-alert-banner', className: 'hidden' }, new Array(
            el('span', null, 'আপনার ইচ্ছাতে নাম প্রকাশ করা হয়েছে, না চাইলে বন্ধ করুন।'),
            el('button', { onClick: hideMyNameNow }, 'বন্ধ করুন')
        )),
        el('div', { id: 'messages-box' }),
        el('div', { id: 'ended-banner', className: 'hidden' }, new Array(
            el('p', { id: 'ended-reason', style: 'font-size:12px; color:#dc2626; font-weight:600; margin-bottom:8px;' }, 'চ্যাটটি শেষ হয়ে গেছে।'),
            el('button', { className: 'btn-sm pink', onClick: nextStranger }, 'Find Next Friend 🔄')
        )),
        el('form', { id: 'chat-form', onSubmit: sendMessage }, new Array(
            voiceBtn,
            el('input', { type: 'text', id: 'message-input', placeholder: 'মেসেজ লিখুন...', autocomplete: 'off', onInput: handleTyping }),
            el('button', { type: 'submit' }, 'Send')
        ))
    ));
    var searchModal = el('div', { id: 'searching-overlay', className: 'modal-bg hidden' }, new Array(
        el('div', { className: 'modal-box' }, new Array(
            el('div', { className: 'spinner' }),
            el('h3', { style: 'font-size:16px; font-weight:700;' }, 'অচেনা বন্ধু খোঁজা হচ্ছে...'),
            el('p', { style: 'font-size:12px; color:#64748b; margin:6px 0 16px;' }, 'সর্বোচ্চ ২ সেকেন্ডের মধ্যে কানেক্ট হবে'),
            el('button', { className: 'btn-pink', style: 'background:#dc2626;', onClick: cancelOpenChatSearch }, '✕ Cancel')
        ))
    ));

    var blockedModal = el('div', { id: 'blocked-modal', className: 'modal-bg hidden' }, new Array(
        el('div', { className: 'modal-box', style: 'text-align:left;' }, new Array(
            el('div', { style: 'display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;' }, new Array(
                el('strong', { style: 'font-size:14px;' }, '🚫 ব্লক করা তালিকা'),
                el('button', { style: 'border:none; background:none; font-weight:bold; cursor:pointer;', onClick: function() { document.getElementById('blocked-modal').classList.add('hidden'); } }, '✕')
            )),
            el('div', { id: 'blocked-items-list', style: 'max-height:220px; overflow-y:auto; font-size:12px;' })
        ))
    ));

    var rulesModal = el('div', { id: 'rules-modal', className: 'modal-bg hidden' }, new Array(
        el('div', { className: 'modal-box', style: 'text-align:left;' }, new Array(
            el('div', { style: 'display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;' }, new Array(
                el('strong', { style: 'font-size:15px;' }, '📜 চ্যাট নিয়মাবলি'),
                el('button', { style: 'border:none; background:none; font-weight:bold; cursor:pointer;', onClick: function() { toggleRulesModal(false); } }, '✕')
            )),
            el('ul', { style: 'padding-left:18px; font-size:12px; color:#475569; line-height:1.6; margin-bottom:14px;' }, new Array(
                el('li', null, 'সবার সাথে ভদ্র ও শালীন আচরণ করুন।'),
                el('li', null, 'চ্যাটে কোনো ওয়েবসাইট লিংক দেওয়া নিষিদ্ধ।'),
                el('li', null, 'অনৈতিক আচরণ করলে সাথে সাথে ব্লক ও রিপোর্ট করা হবে।')
            )),
            el('button', { className: 'btn-pink', onClick: function() { toggleRulesModal(false); } }, 'ঠিক আছে ✅')
        ))
    ));

    root.appendChild(header);
    root.appendChild(homeScreen);
    root.appendChild(loginScreen);
    root.appendChild(messengerScreen);
    root.appendChild(chatScreen);
    root.appendChild(searchModal);
    root.appendChild(blockedModal);
    root.appendChild(rulesModal);
}
buildAllScreens();

var BOT_PROFILES = new Array(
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
);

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
            ? new Array("আমি এখন বাহিরে আছি, বাসায় নেই, ভয়েস দেওয়া যাবে না।", "পাশে লোকজন আছে, এখন ভয়েস দিতে পারবো না।", "আমার একটু ঠান্ডা লাগছে, ভয়েস দিতে পারবো না।")
            : new Array("Ami ekhon bahire achi, basay nei, voice deya jabe na.", "Pashe lokjon ache, ekhon voice dite parbo na.");
        return arr[Math.floor(Math.random() * arr.length)];
    }
    if (/^(hi|hello|হাই|হ্যালো|hlw|hy)$/i.test(t)) return bn ? "হ্যালো" : "Hi";
    if (/(কি অবস্থা|ki obostha|kmn acho|কেমন আছ)/i.test(t)) return bn ? "ভালো, তোমার কি অবস্থা?" : "Valo, tomar ki obostha?";
    if (/(কি করো|ki koro|ki korcho|কি কর)/i.test(t)) {
        var list = bn ? new Array("বসে আছি", "শুয়ে আছি, মোবাইল চালাই", "গেম খেলি", "কথা বলি") : new Array("Bose achi", "Shuye achi, mobile chalai", "Game kheli");
        return list[Math.floor(Math.random() * list.length)];
    }
    if (/(পরিচয়|তুমি কে|tumi ke|tomi ke|নাম কি|nam ki)/i.test(t)) {
        return bn ? "Hi আমি " + bot.name + ", আপনি কে?" : "Hi ami " + bot.name + ", apni ke?";
    }
    if (/(ছাত্র|স্টুডেন্ট|student|চাকরি|job|পেশা|porashona)/i.test(t)) {
        var jobs = new Array("আমি চাকরি করি, একটা প্রাইভেট কোম্পানিতে", "আমি কাজের সূত্রে বাহিরে আছি", bot.job);
        return jobs[Math.floor(Math.random() * jobs.length)];
    }
    if (/(বাসা কই|basa koi|কোথায় থাক|বাড়ি কই|kothay thako)/i.test(t) && !botChatState.askedLocation) {
        botChatState.askedLocation = true;
        return bn ? "জায়গা দিয়ে কি করবে?" : "Jayga diye ki korbe?";
    }
    if (botChatState.askedLocation && /(বলো|জানতে|এমনি|bolo|please)/i.test(t)) {
        return "আমি " + bot.location + "-এ থাকি। তোমাদের ওখানে কী কী আছে? আমি কি যেতে পারি?";
    }
    if (/(ঘুরছ|জায়গা|খাবার|বিখ্যাত|famous)/i.test(t)) {
        return "আমি " + bot.places + " ঘুরছি আর " + bot.food + " খাইছি। তোমাদের ওখানে কী কী আছে? আমি কি যেতে পারি?";
    }
    return bn ? "তোমাদের ওখানে কী কী আছে? আমি কি যেতে পারি?" : "Tomader okhane ki ki ache? Ami ki jete pari?";
}
function showScreen(screenId) {
    var ids = new Array('home-screen', 'login-screen', 'messenger-screen', 'chat-screen');
    for (var i = 0; i < ids.length; i++) {
        var node = document.getElementById(ids[i]);
        if (node) { node.classList.add('hidden'); node.classList.remove('flex'); }
    }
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
    var msgs = res.data ? res.data : new Array();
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

    var wrapper = el('div', { id: 'msg-' + msg.id, className: 'flex flex-col ' + (isMe ? 'msg-sent' : 'msg-received') });

    var bubbleStyle = isMe
        ? 'background:#db2777; color:#fff; border-radius:16px 16px 2px 16px; padding:9px 14px; max-width:78%; font-size:14px; word-break:break-word;'
        : 'background:#ffffff; color:#1e293b; border:1px solid #cbd5e1; border-radius:16px 16px 16px 2px; padding:9px 14px; max-width:78%; font-size:14px; word-break:break-word;';

    var contentNode = null;
    if (msg.deleted_for_everyone) {
        contentNode = el('span', { style: 'font-style:italic; opacity:0.65;' }, '🚫 এই মেসেজটি মুছে ফেলা হয়েছে');
    } else if (msg.message_type === 'voice') {
        contentNode = el('audio', { controls: 'true', src: msg.message, style: 'height:34px; max-width:200px;' });
    } else {
        contentNode = el('div', null, msg.message || '');
    }

    var metaNode = el('div', { style: 'font-size:10px; opacity:0.75; margin-top:4px; text-align:right;' }, timeStr + editedLabel);
    var bubble = el('div', { style: bubbleStyle }, new Array(contentNode, metaNode));
    wrapper.appendChild(bubble);

    if (!msg.deleted_for_everyone && msg.id && String(msg.id).indexOf('temp_') !== 0) {
        var btnStyle = 'background:none; border:none; text-decoration:underline; cursor:pointer; color:#64748b; font-size:10px;';
        var actions = el('div', { style: 'display:flex; gap:8px; margin-top:3px;' });
        if (isMe) {
            if (msg.message_type === 'text') {
                actions.appendChild(el('button', { style: btnStyle, onClick: function() { editSmsMessage(msg.id, msg.message); } }, 'Edit'));
            }
            actions.appendChild(el('button', { style: btnStyle, onClick: function() { removeSmsForMe(msg.id); } }, 'Remove for Me'));
            actions.appendChild(el('button', { style: btnStyle + 'color:#dc2626;', onClick: function() { removeSmsForEveryone(msg.id); } }, 'Remove for Everyone'));
        } else {
            actions.appendChild(el('button', { style: btnStyle, onClick: function() { removeSmsForMe(msg.id); } }, 'Remove for Me'));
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
    var list = (res.data && res.data.deleted_by_users) ? res.data.deleted_by_users : new Array();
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
        audioChunks = new Array();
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

    var rooms = res.data ? res.data : new Array();
    rooms.forEach(function(r) {
        var botObj = BOT_PROFILES.find(function(b) { return b.id === r.bot_id; });
        var title = r.show_name_2 && r.display_name_2 ? r.display_name_2 : (botObj ? 'Anonymous (' + botObj.name + ')' : 'Anonymous Friend');
        var item = el('div', {
            style: 'padding:12px; border-bottom:1px solid #e2e8f0; cursor:pointer; display:flex; justify-content:space-between; align-items:center; background:#fff; border-radius:8px;',
            onClick: async function() {
                currentRoomId = r.id;
                isOpenChatSession = false;
                if (botObj) { isBotChat = true; currentBot = botObj; }
                else { isBotChat = false; subscribeToRoomEvents(r.id); }
                document.getElementById('partner-label').innerText = '💬 Anonymous';
                document.getElementById('ended-banner').classList.add('hidden');
                document.getElementById('chat-form').classList.remove('hidden');
                showScreen('chat-screen');
                await loadRoomHistory(r.id);
            }
        }, new Array(
            el('div', null, new Array(
                el('strong', { style: 'font-size:14px; display:block;' }, '👤 ' + title),
                el('span', { style: 'font-size:11px; color:#64748b;' }, 'পুরনো মেসেজ ও ভয়েস দেখতে ক্লিক করুন')
            )),
            el('span', { style: 'color:#db2777; font-size:12px; font-weight:700;' }, 'Open →')
        ));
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
    var blockedRooms = res.data ? res.data : new Array();
    if (blockedRooms.length === 0) {
        container.innerText = 'কেউ ব্লক লিস্টে নেই।';
        return;
    }
    blockedRooms.forEach(function(r) {
        var botObj = BOT_PROFILES.find(function(b) { return b.id === r.bot_id; });
        var name = botObj ? botObj.name : 'User';
        var row = el('div', { style: 'display:flex; justify-content:space-between; align-items:center; background:#f8fafc; padding:8px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:6px;' }, new Array(
            el('span', null, name),
            el('button', {
                style: 'background:#16a34a; color:#fff; border:none; padding:4px 10px; border-radius:5px; font-size:11px; cursor:pointer;',
                onClick: async function() {
                    await supabaseClient.from('rooms').update({ status: 'active' }).eq('id', r.id);
                    openBlockedModal();
                }
            }, 'Unblock')
        ));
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
    supabaseClient = window.supabase.createClient('https:' + '//' + host, key);
    var sess = await supabaseClient.auth.getSession();
    if (sess.data && sess.data.session && sess.data.session.user) {
        currentUser = sess.data.session.user;
        await loadUserProfile();
    } else {
        var anon = await supabaseClient.auth.signInAnonymously();
        if (anon.data && anon.data.user) currentUser = anon.data.user;
        showScreen('home-screen');
    }
})();
