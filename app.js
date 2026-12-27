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
