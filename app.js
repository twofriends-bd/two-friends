const SUPABASE_URL = 'https://' + ['obqfrrupxadhsuifvock', 'supabase', 'co'].join('.');
const SUPABASE_KEY = 'sb_publishable_DXbbWyhjSC3ton65cUsEHg_kOiFpA9z';
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let currentUser = null, currentRoomId = null, roomSubscription = null, messageSubscription = null, typingTimeout = null;
let nickname = '', partnerNickname = 'Friend', partnerIdGlobal = '', authMode = 'signup';
let isBotChat = false, botWaitTimer = null, botReplyTimer = null, currentBot = null, botAskCount = 0;
let mediaRecorder = null, audioChunks = [], isRecording = false;

const RAW_PROFILES = [
    { div:'ময়মনসিংহ', area:'ময়মনসিংহ সদর', dists:'ময়মনসিংহ, জামালপুর আর শেরপুর', fam:'৪ জন—বাবা, মা, আমি আর ছোট বোন', places:'জয়নুল আবেদিন পার্ক, নজরুল বিশ্ববিদ্যালয়, কৃষি বিশ্ববিদ্যালয়, গজনী অবকাশ ও মধুটিলা ইকোপার্ক', food:'মুক্তাগাছার মণ্ডা আর শেরপুরের ছানার পায়েস', dialect:'তুমি কই যাওবাইন?', job:'চাকরি করি, একটা প্রাইভেট কোম্পানিতে' },
    { div:'ময়মনসিংহ', area:'শেরপুর সদর', dists:'শেরপুর আর নেত্রকোনা', fam:'৫ জন—বাবা, মা, দাদি, আমি আর বড় ভাই', places:'পানিহাটা-তারানি পাহাড়, ভোগাই নদী, কর্ণঝোরা রাজার পাহাড় ও বিরিশিরি চীনামাটির পাহাড়', food:'তুলশীমালা চালের ভাত, রাঙটিয়ার গুলগুলি আর বালিশ মিষ্টি', dialect:'কিতা করতাছইন?', job:'অনার্সে পড়ি' },
    { div:'ময়মনসিংহ', area:'জামালপুর সদর', dists:'জামালপুর, শেরপুর আর ময়মনসিংহ', fam:'৩ জন—বাবা, মা আর আমি', places:'লাউচাপড়া পাহাড়, যমুনার চর, পৌনে তিন আনী জমিদার বাড়ি ও মুক্তাগাছা জমিদার বাড়ি', food:'মেলান্দহের ছানার পোলাও আর মুক্তাগাছার মণ্ডা', dialect:'অখন বাড়িত যাইবাম', job:'বাহিরে থাকি, কাজের সূত্রে' },
    { div:'ময়মনসিংহ', area:'নেত্রকোনা সদর', dists:'নেত্রকোনা, ময়মনসিংহ আর শেরপুর', fam:'৪ জন—বাবা, মা, আমি আর ছোট ভাই', places:'লেঙ্গুরা পাহাড়, ডিঙ্গাপোতা হাওর, শশী লজ, ব্রহ্মপুত্র নদ ও মায়াবী লেক', food:'গয়ানাথের বালিশ মিষ্টি আর হাওরের তাজা মাছ', dialect:'আফনে ভালা আছইন নি?', job:'একটা প্রাইভেট কোম্পানিতে চাকরি করি' },
    { div:'ময়মনসিংহ', area:'মুক্তাগাছা, ময়মনসিংহ', dists:'ময়মনসিংহ আর জামালপুর', fam:'৫ জন—বাবা, মা, আমি, বড় বোন আর ছোট ভাই', places:'আলাদিন্স পার্ক, কুমিরের খামার, গৌরীপুর রাজবাড়ী ও ইসলামপুর কাঁসা শিল্প এলাকা', food:'মুক্তাগাছার আসল মণ্ডা আর হাঁসের মাংস', dialect:'কই থাইক্যা আইছইন?', job:'পড়াশোনা করি' },
    { div:'ময়মনসিংহ', area:'নালিতাবাড়ী, শেরপুর', dists:'শেরপুর, ময়মনসিংহ আর নেত্রকোনা', fam:'৪ জন—বাবা, মা, আমি আর দাদা', places:'মধুটিলা ইকোপার্ক, তেলিখালী স্মৃতিসৌধ, গজনী অবকাশ ও রাজধলা বিল', food:'বাঁশকোরল আর শেরপুরের ছানার পায়েস', dialect:'হুনছইন নি কথাডা?', job:'কাজের সূত্রে বাহিরে আছি' },
    { div:'ময়মনসিংহ', area:'ত্রিশাল, ময়মনসিংহ', dists:'ময়মনসিংহ, নেত্রকোনা আর জামালপুর', fam:'৩ জন—মা, আমি আর ছোট বোন', places:'দরিরামপুর বটতলা, জয়নুল আবেদিন সংগ্রহশালা ও হুমায়ূন আহমেদের বাড়ি কুতুবপুর', food:'মাষকলাইয়ের ডাল আর রসমালাই', dialect:'ভাত খাইছইন নি?', job:'প্রাইভেট জব করি' },
    { div:'ময়মনসিংহ', area:'ঝিনাইগাতী, শেরপুর', dists:'শেরপুর আর জামালপুর', fam:'৪ জন—বাবা, মা, আমি আর বড় ভাই', places:'গজনী অবকাশের ঝুলন্ত ব্রিজ, গড়জরিপা বারোদুয়ারী মসজিদ ও দয়াময়ী মন্দির', food:'রাঙটিয়া মোড়ের গরম গুলগুলি আর চারু সুইটসের মালাই চাপ', dialect:'আইজকা আর যাইবাম না', job:'অনার্স ফাইনাল ইয়ারে পড়ি' },
    { div:'ময়মনসিংহ', area:'দুর্গাপুর, নেত্রকোনা', dists:'নেত্রকোনা, ময়মনসিংহ আর শেরপুর', fam:'৫ জন—বাবা, মা, দাদা, দাদি আর আমি', places:'বিজয়পুর চীনামাটির পাহাড়, কমলা রানীর দিঘি, আঠারবাড়ি জমিদার বাড়ি ও নাকুগাঁও বন্দর', food:'বিরিশিরির পাহাড়ি পিঠা আর নেত্রকোনার বালিশ মিষ্টি', dialect:'আমরার বাড়িত বেড়াইতে আইবাইন', job:'একটা অফিসে জব করি' },
    { div:'ময়মনসিংহ', area:'বকশীগঞ্জ, জামালপুর', dists:'জামালপুর, শেরপুর, ময়মনসিংহ আর নেত্রকোনা', fam:'৪ জন—বাবা, মা, আমি আর ছোট ভাই', places:'লাউচাপড়া অবকাশ কেন্দ্র, মধুটিলা ইকোপার্ক, কৃষি বিশ্ববিদ্যালয় ও বিরিশিরি', food:'ছানার পায়েস, ছানার পোলাও আর মুক্তাগাছার মণ্ডা', dialect:'বহুত দিন পর দেহা হইলো', job:'বাহিরে কাজের সূত্রে থাকি' },
    { div:'ঢাকা', area:'পুরান ঢাকা', dists:'ঢাকা, নারায়ণগঞ্জ আর মুন্সিগঞ্জ', fam:'৪ জন—বাবা, মা, আমি আর ছোট বোন', places:'লালবাগ কেল্লা, আহসান মঞ্জিল, বুড়িগঙ্গা নদী, পানাম নগর ও পদ্মা সেতু এলাকা', food:'পুরান ঢাকার কাচ্চি বিরিয়ানি, বাকরখানি আর মাওয়ার ইলিশ ভাজা', dialect:'আব্বে হালা, কই যাস?', job:'একটা প্রাইভেট কোম্পানিতে চাকরি করি' },
    { div:'ঢাকা', area:'কিশোরগঞ্জ সদর', dists:'কিশোরগঞ্জ, নরসিংদী আর গাজীপুর', fam:'৫ জন—বাবা, মা, দাদি, আমি আর ছোট ভাই', places:'নিকলী ও মিঠামইন হাওরের অল-ওয়েদার সড়ক, উয়ারী-বটেশ্বর ও সাফারি পার্ক', food:'অষ্টগ্রামের পনির আর নরসিংদীর সাগর কলা', dialect:'কিতা করতাছো ভাই?', job:'পড়াশোনা করি' },
    { div:'ঢাকা', area:'টাঙ্গাইল সদর', dists:'টাঙ্গাইল, গাজীপুর আর মানিকগঞ্জ', fam:'৩ জন—বাবা, মা আর আমি', places:'মধুপুর জাতীয় উদ্যান, মহেরা জমিদার বাড়ি, যমুনা সেতু ও বালিয়াটি জমিদার বাড়ি', food:'পোড়াবাড়ির আসল চমচম', dialect:'কই যাও মিয়া?', job:'চাকরি করি, প্রাইভেট ফার্মে' },
    { div:'ঢাকা', area:'ফরিদপুর সদর', dists:'ফরিদপুর, গোপালগঞ্জ আর রাজবাড়ী', fam:'৪ জন—বাবা, মা, আমি আর বড় ভাই', places:'জসীমউদ্দীনের বাড়ি, পদ্মার চর, টুঙ্গিপাড়া ও গোয়ালন্দ ঘাট', food:'খেজুরের গুড় আর পদ্মার তাজা ইলিশ', dialect:'তুমি এহন কনে যাও?', job:'বাহিরে থাকি কাজের সূত্রে' },
    { div:'ঢাকা', area:'গাজীপুর সদর', dists:'গাজীপুর, ঢাকা আর টাঙ্গাইল', fam:'৪ জন—বাবা, মা, আমি আর ছোট বোন', places:'নুহাশ পল্লী, ভাওয়াল রাজবাড়ী, মিরপুর চিড়িয়াখানা ও ধনবাড়ী নবাব প্যালেস', food:'গাজীপুরের কাঁঠাল আর ঢাকার মোরগ পোলাও', dialect:'আইজকা আর কাম করুম না', job:'প্রাইভেট কোম্পানিতে আছি' },
    { div:'ঢাকা', area:'নারায়ণগঞ্জ সদর', dists:'নারায়ণগঞ্জ, মুন্সিগঞ্জ আর ঢাকা', fam:'৫ জন—বাবা, মা, আমি, বড় বোন আর ছোট ভাই', places:'মুড়াপাড়া জমিদার বাড়ি, বাংলার তাজমহল, শীতলক্ষ্যা নদী ও আড়িয়াল বিল', food:'সোনারগাঁওয়ের মিষ্টি ও দই', dialect:'কী অবস্থা, ভালা নি?', job:'অনার্সে পড়ি' },
    { div:'ঢাকা', area:'গোপালগঞ্জ সদর', dists:'গোপালগঞ্জ, মাদারীপুর আর শরীয়তপুর', fam:'৩ জন—মা, আমি আর বড় ভাই', places:'মধুমতি নদী, কোটালীপাড়ার বিল, শকুনি লেক ও সুরেশ্বর দরবার শরিফ', food:'গোপালগঞ্জের রসগোল্লা ও পিঠা', dialect:'মোরা এহন বাড়ি যাবানে', job:'একটা কোম্পানিতে জব করি' },
    { div:'ঢাকা', area:'নরসিংদী সদর', dists:'নরসিংদী, কিশোরগঞ্জ আর ঢাকা', fam:'৪ জন—বাবা, মা, আমি আর দাদা', places:'ড্রিম হলিডে পার্ক, মেঘনা নদী, ইটনা হাওর ও হাতিরঝিল', food:'নকশি পিঠা আর অমৃতসাগর কলা', dialect:'তুমি কই থাইক্যা আইলা?', job:'পড়াশোনা করি' },
    { div:'ঢাকা', area:'মানিকগঞ্জ সদর', dists:'মানিকগঞ্জ, ঢাকা আর টাঙ্গাইল', fam:'৪ জন—বাবা, মা, আমি আর ছোট ভাই', places:'আরিচা ঘাট, তেওতা জমিদার বাড়ি, জাতীয় স্মৃতিসৌধ ও পাকুটিয়া জমিদার বাড়ি', food:'হাজারী গুড়ের সন্দেশ', dialect:'এইহানে আইসো দেহি', job:'বাহিরে আছি কাজের সূত্রে' },
    { div:'ঢাকা', area:'শরীয়তপুর সদর', dists:'শরীয়তপুর, মাদারীপুর আর মুন্সিগঞ্জ', fam:'৫ জন—বাবা, মা, দাদা, দাদি আর আমি', places:'পদ্মা নদীর পাড়, মিঠাপুর জমিদার বাড়ি ও বিক্রমপুরের পদ্মা রিসোর্ট', food:'পদ্মার তাজা ইলিশ আর চিতই পিঠা', dialect:'মোগো বাড়িত আইসো একদিন', job:'প্রাইভেট চাকরি করি' }
];
const EXTRA_PROFILES = [
    { div:'চট্টগ্রাম', area:'চট্টগ্রাম সদর', dists:'চট্টগ্রাম, কক্সবাজার আর রাঙামাটি', fam:'৪ জন—বাবা, মা, আমি আর ছোট বোন', places:'পতেঙ্গা সমুদ্র সৈকত, ফয়স লেক, চন্দ্রনাথ পাহাড়, মেরিন ড্রাইভ ও কাপ্তাই লেক', food:'মেজবানি মাংস আর কালা ভুনা', dialect:'অঁনে ক্যান আছন?', job:'একটা প্রাইভেট কোম্পানিতে চাকরি করি' },
    { div:'চট্টগ্রাম', area:'কক্সবাজার সদর', dists:'কক্সবাজার আর বান্দরবান', fam:'৩ জন—বাবা, মা আর আমি', places:'ইনানী বিচ, হিমছড়ি ঝরনা, সেন্টমার্টিন দ্বীপ ও নীলাচল', food:'সামুদ্রিক কোরাল মাছ ফ্রাই আর রূপচাঁদা ভাজা', dialect:'অঁনে কঁডে যান?', job:'বাহিরে থাকি কাজের সূত্রে' },
    { div:'চট্টগ্রাম', area:'কুমিল্লা সদর', dists:'কুমিল্লা, ব্রাহ্মণবাড়িয়া আর চাঁদপুর', fam:'৫ জন—বাবা, মা, দাদি, আমি আর ছোট ভাই', places:'ময়নামতি শালবন বিহার, ধর্মসাগর পাড় ও তিতাস নদী', food:'মাতৃভাণ্ডারের রসমালাই আর ছানামুখী', dialect:'তুমি কই যাও গো?', job:'অনার্সে পড়ি' },
    { div:'চট্টগ্রাম', area:'নোয়াখালী সদর', dists:'নোয়াখালী, ফেনী আর লক্ষ্মীপুর', fam:'৪ জন—বাবা, মা, আমি আর বড় ভাই', places:'নিঝুম দ্বীপ, বিজয় সিংহ দিঘি ও মেঘনা নদীর পাড়', food:'খোলাজা পিঠা আর নারকেল নাড়ু', dialect:'কিল্লাই আইছেন ভাই?', job:'প্রাইভেট জব করি' },
    { div:'চট্টগ্রাম', area:'রাঙামাটি সদর', dists:'রাঙামাটি আর খাগড়াছড়ি', fam:'৪ জন—বাবা, মা, আমি আর ছোট বোন', places:'সাজেক ভ্যালি, শুভলং ঝরনা, ঝুলন্ত ব্রিজ ও আলুটিলা গুহা', food:'ব্যাম্বু চিকেন আর পাহাড়ি ফল', dialect:'আজি কি সুন্দর দিন', job:'পড়াশোনা করি' },
    { div:'চট্টগ্রাম', area:'বান্দরবান সদর', dists:'বান্দরবান আর কক্সবাজার', fam:'৫ জন—বাবা, মা, আমি, বড় বোন আর ছোট ভাই', places:'বগালেক, নীলগিরি, সাঙ্গু নদী ও মহেশখালী দ্বীপ', food:'পাহাড়ি মুন্ডি আর শুঁটকি ভর্তা', dialect:'পাহাড়ে ঘুরতে খুব মজা', job:'কাজের সূত্রে বাহিরে আছি' },
    { div:'চট্টগ্রাম', area:'চাঁদপুর সদর', dists:'চাঁদপুর, কুমিল্লা আর নোয়াখালী', fam:'৩ জন—মা, আমি আর ছোট ভাই', places:'বড় স্টেশন মোলহেড, মেঘনা নদী ও লালমাই পাহাড়', food:'চাঁদপুরের তাজা ইলিশ মাছ ভাজা', dialect:'ইলিশ মাছ খাইবেন নি?', job:'একটা কোম্পানিতে জব করি' },
    { div:'চট্টগ্রাম', area:'ব্রাহ্মণবাড়িয়া সদর', dists:'ব্রাহ্মণবাড়িয়া, কুমিল্লা আর চট্টগ্রাম', fam:'৪ জন—বাবা, মা, আমি আর দাদা', places:'মেঘনা সেতু এলাকা, সরাইল হাওর ও খৈয়াছড়া ঝরনা', food:'ছানামুখী আর তালের বড়া', dialect:'কী খবর, ভালা আছেন নি?', job:'অনার্সে পড়ি' },
    { div:'চট্টগ্রাম', area:'ফেনী সদর', dists:'ফেনী, চট্টগ্রাম আর নোয়াখালী', fam:'৪ জন—বাবা, মা, আমি আর ছোট বোন', places:'শমসের গাজীর বাঁশের কেল্লা, মুহুরী প্রজেক্ট ও বাঁশখালী চা বাগান', food:'ফেনীর খণ্ডলের মিষ্টি', dialect:'হেতেনে কই গেছে?', job:'প্রাইভেট চাকরি করি' },
    { div:'চট্টগ্রাম', area:'খাগড়াছড়ি সদর', dists:'খাগড়াছড়ি, রাঙামাটি আর চট্টগ্রাম', fam:'৫ জন—বাবা, মা, দাদা, দাদি আর আমি', places:'আলুটিলা গুহা, তৈদুছড়া ঝরনা ও কাপ্তাই লেক', food:'জুম চালের ভাত আর ব্যাম্বু চিকেন', dialect:'পাহাড়ের বাতাস খুব ঠাণ্ডা', job:'বাহিরে থাকি' },
    { div:'সিলেট', area:'সিলেট সদর', dists:'সিলেট, মৌলভীবাজার আর সুনামগঞ্জ', fam:'৪ জন—বাবা, মা, আমি আর ছোট ভাই', places:'জাফলং, বিছানাকান্দি, রাতারগুল জলারবন, শ্রীমঙ্গল ও টাঙ্গুয়ার হাওর', food:'সাতকড়া দিয়ে গরুর মাংস', dialect:'আফনে ভালা আছইন নি?', job:'একটা প্রাইভেট কোম্পানিতে চাকরি করি' },
    { div:'সিলেট', area:'শ্রীমঙ্গল, মৌলভীবাজার', dists:'মৌলভীবাজার আর হবিগঞ্জ', fam:'৩ জন—বাবা, মা আর আমি', places:'লাউয়াছড়া জাতীয় উদ্যান, মাধবপুর লেক, মাধবকুণ্ড ও সাতছড়ি', food:'সাত রঙের চা আর আনারস', dialect:'ছার বাগান ঘুরতে খুব ভালা লাগে', job:'অনার্সে পড়ি' },
    { div:'সিলেট', area:'সুনামগঞ্জ সদর', dists:'সুনামগঞ্জ আর সিলেট', fam:'৫ জন—বাবা, মা, দাদি, আমি আর ছোট বোন', places:'টাঙ্গুয়ার হাওর, নিলাদ্রী লেক, বারেক টিলা, জাদুকাটা নদী ও সাদা পাথর', food:'হাওরের তাজা চিতল ও বোয়াল মাছ', dialect:'হাওরের ফানি খুব ঠাণ্ডা', job:'কাজের সূত্রে বাহিরে আছি' },
    { div:'সিলেট', area:'হবিগঞ্জ সদর', dists:'হবিগঞ্জ, মৌলভীবাজার আর সিলেট', fam:'৪ জন—বাবা, মা, আমি আর বড় ভাই', places:'লক্ষ্মীবাওর জলাবন, হামহাম জলপ্রপাত ও শাহজালাল (রহ.)-এর মাজার', food:'সিলেটের আখনি বিরিয়ানি', dialect:'কিতা খবর ভাইসাব?', job:'প্রাইভেট জব করি' },
    { div:'সিলেট', area:'গোয়াইনঘাট, সিলেট', dists:'সিলেট আর সুনামগঞ্জ', fam:'৪ জন—বাবা, মা, আমি আর ছোট বোন', places:'পিয়াইন নদী, জাফলং, সংগ্রামপুঞ্জি ঝরনা ও লালাখালের নীল পানি', food:'পাথুরে নদীর মাছ আর সাতকড়ার মাংস', dialect:'আইজকা মেঘ খুব সুন্দর', job:'পড়াশোনা করি' },
    { div:'রাজশাহী', area:'রাজশাহী সদর', dists:'রাজশাহী, চাঁপাইনবাবগঞ্জ আর নাটোর', fam:'৪ জন—বাবা, মা, আমি আর ছোট বোন', places:'পদ্মার পাড়, পুঠিয়া রাজবাড়ী, ছোট সোনা মসজিদ ও উত্তরা গণভবন', food:'ফজলি আম আর কালাই রুটি', dialect:'হামাক একটা আম দ্যাও তো বাহে', job:'একটা কোম্পানিতে জব করি' },
    { div:'রাজশাহী', area:'বগুড়া সদর', dists:'বগুড়া, নওগাঁ আর জয়পুরহাট', fam:'৩ জন—বাবা, মা আর আমি', places:'মহাস্থানগড়, গোকুল মেধ, পাহাড়পুর বৌদ্ধ বিহার ও আলতাদিঘি', food:'শেরপুরের আসল দই আর আলুঘাঁটি', dialect:'ক্যাংকা আছেন বাহে?', job:'অনার্সে পড়ি' },
    { div:'রাজশাহী', area:'নাটোর সদর', dists:'নাটোর, পাবনা আর সিরাজগঞ্জ', fam:'৫ জন—বাবা, মা, দাদি, আমি আর ছোট ভাই', places:'রানী ভবানী রাজবাড়ী, চলনবিল, হার্ডিঞ্জ ব্রিজ ও যমুনা নদীর পাড়', food:'নাটোরের কাঁচাগোল্লা আর চলনবিলের মাছ', dialect:'হামার বাড়ি নাটোর', job:'প্রাইভেট চাকরি করি' },
    { div:'রাজশাহী', area:'পাবনা সদর', dists:'পাবনা, সিরাজগঞ্জ আর নাটোর', fam:'৪ জন—বাবা, মা, আমি আর বড় ভাই', places:'পাকশী রিসোর্ট, লালন শাহ সেতু, গাজনার বিল ও রবীন্দ্র কাছারিবাড়ি', food:'পাবনার প্যারা সন্দেশ আর ঘি', dialect:'তুমি কনে যাচ্ছো?', job:'বাহিরে থাকি' },
    { div:'খুলনা', area:'খুলনা সদর', dists:'খুলনা, বাগেরহাট আর সাতক্ষীরা', fam:'৪ জন—বাবা, মা, আমি আর ছোট ভাই', places:'করমজল, সুন্দরবন, ষাট গম্বুজ মসজিদ ও কলাগাছিয়া ইকোট্যুরিজম', food:'চুইঝালের মাংস আর সুন্দরবনের মধু', dialect:'তুমি কী কইরছো এখুন?', job:'একটা প্রাইভেট কোম্পানিতে চাকরি করি' },
    { div:'খুলনা', area:'যশোর সদর', dists:'যশোর, ঝিনাইদহ আর নড়াইল', fam:'৩ জন—বাবা, মা আর আমি', places:'সাগরদাঁড়ি, ভৈরব নদ, বারোবাজারের প্রাচীন মসজিদ ও এস এম সুলতানের বাড়ি', food:'খেজুরের গুড়ের পাটালি আর সাদেক গোল্লা', dialect:'ওহানে যাবানে নাকি?', job:'অনার্সে পড়ি' },
    { div:'খুলনা', area:'কুষ্টিয়া সদর', dists:'কুষ্টিয়া, মেহেরপুর আর চুয়াডাঙ্গা', fam:'৫ জন—বাবা, মা, দাদি, আমি আর ছোট বোন', places:'লালন শাহের মাজার, শিলাইদহ কুঠিবাড়ি, পদ্মা নদী ও মুজিবনগর স্মৃতিসৌধ', food:'তিলের খাজা, কুলফি মালাই আর সাবিত্রী মিষ্টি', dialect:'লালন মেলায় খুব ভিড় হয়', job:'প্রাইভেট জব করি' },
    { div:'বরিশাল', area:'বরিশাল সদর', dists:'বরিশাল, পটুয়াখালী আর ঝালকাঠি', fam:'৪ জন—বাবা, মা, আমি আর ছোট বোন', places:'দুর্গাসাগর দিঘি, গুঠিয়া মসজিদ, কীর্তনখোলা নদী, কুয়াকাটা ও ভিমরুলি পেয়ারা বাজার', food:'তাজা ইলিশ মাছ আর আমড়ার আচার', dialect:'মোর লগে হেইখানে যাবি নি?', job:'একটা কোম্পানিতে জব করি' },
    { div:'বরিশাল', area:'ভোলা সদর', dists:'ভোলা আর বরিশাল', fam:'৩ জন—বাবা, মা আর আমি', places:'মনপুরা দ্বীপ, জ্যাকব টাওয়ার, চর কুকরি-মুকরি ও মেঘনা নদীর পাড়', food:'মহিষের দুধের কাঁচা দই আর ইলিশ মাছ ভাজা', dialect:'মোগো দ্বীপে ঘুরতে আইসো', job:'বাহিরে থাকি কাজের সূত্রে' },
    { div:'রংপুর', area:'রংপুর সদর', dists:'রংপুর, দিনাজপুর আর পঞ্চগড়', fam:'৪ জন—বাবা, মা, আমি আর ছোট ভাই', places:'তাজহাট জমিদার বাড়ি, ভিন্নজগৎ পার্ক, কান্তজিউ মন্দির, রামসাগর ও বাংলাবান্ধা', food:'রংপুরের হাড়িভাঙ্গা আম', dialect:'বাহে, তোমরা কেমন আছেন?', job:'অনার্সে পড়ি' },
    { div:'রংপুর', area:'দিনাজপুর সদর', dists:'দিনাজপুর, ঠাকুরগাঁও আর পঞ্চগড়', fam:'৩ জন—বাবা, মা আর আমি', places:'আশুরার বিল, শালবন, পুনর্ভবা নদী, সূর্যপুরী আমগাছ ও ভিতরগড়', food:'দিনাজপুরের লিচু, কাটারিভোগ চাল আর পাঁপড়', dialect:'হামরা আইজকা লিচু খামো', job:'প্রাইভেট চাকরি করি' }
];
const ALL_DATA = RAW_PROFILES.concat(EXTRA_PROFILES);
const BOT_NAMES = ['Sumaiya','Tania','Nusrat','Mim','Sadiya','Jannat','Farhana','Lamia','Riya','Mitu','Rafi','Siam','Tanvir','Mahim','Nayeem','Sajib','Arif','Shakil','Fahim','Imran','Saifi','Nadia','Sabina','Tasfia','Anika','Mahi','Rana','Hasan','Sohel','Rubel','Mehedi','Tamim','Asif','Ridoy','Sagor','Biplob','Ayesha','Nila','Tumpa','Rima'];
const BOT_PROFILES = ALL_DATA.map((item, idx) => ({
    name: BOT_NAMES[idx % BOT_NAMES.length],
    gender: (idx % BOT_NAMES.length) < 10 || ((idx % BOT_NAMES.length) >= 21 && (idx % BOT_NAMES.length) <= 25) || (idx % BOT_NAMES.length) >= 36 ? 'girl' : 'boy',
    ...item
}));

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

function isBanglaScript(text) {
    return /[\u0980-\u09FF]/.test(text);
}

function getSmartBotReply(userMsg, bot) {
    const t = userMsg.trim().toLowerCase();
    const bn = isBanglaScript(userMsg);

    if (/^(hi|hello|hlw|hy|হাই|হ্যালো)$/i.test(t)) return bn ? 'হ্যালো' : 'Hi';
    if (/(salam|সালাম|assalam)/i.test(t)) return bn ? 'ওয়ালাইকুম আসসালাম' : 'Walaikum Assalam';

    if (/(voice|ভয়েস|ভয়েস|voca|audio|kotha shonao|কথা শোনাও)/i.test(t)) {
        const excusesBn = ['আমি এখন বাহিরে আছি, বাসায় নেই, ভয়েস দেওয়া যাবে না।', 'পাশে লোকজন আছে, এখন ভয়েস দিতে পারবো না।', 'আমার একটু ঠান্ডা লাগছে, ভয়েস দিতে পারবো না।'];
        const excusesEn = ['Ami ekhon bahire achi, basay nei, voice dewa jabe na.', 'Pashe lokjon ache, ekhon voice dite parbo na.', 'Amar ektu thanda lagche, voice dite parbo na.'];
        const list = bn ? excusesBn : excusesEn;
        return list[Math.floor(Math.random() * list.length)];
    }

    if (/(bot|বট|robot|রোবট|ai|fake|ফেক)/i.test(t)) return bn ? 'আজব তো! বট হতে যাবো কেন?' : 'Ajob to! Bot hote jabo keno?';
    if (/(ki obostha|কি অবস্থা|কী অবস্থা|kemon acho|kamon aco|কেমন আছো|kmn)/i.test(t)) return bn ? 'ভালো, তোমার কি অবস্থা?' : 'Valo, tomar ki obostha?';

    if (/(ki koro|ki korcho|ki korso|কি করো|কী করো|কী করছো)/i.test(t)) {
        const actsBn = ['বসে আছি', 'শুয়ে আছি, মোবাইল চালাই', 'গেম খেলি', 'কথা বলি'];
        const actsEn = ['Bose achi', 'Shuye achi, mobile chalai', 'Game kheli', 'Kotha boli'];
        const list = bn ? actsBn : actsEn;
        return list[Math.floor(Math.random() * list.length)];
    }

    if (/(porichoy|পরিচয়|পরিচয়|ke tumi|ke tomi|কে তুমি|nam ki|নাম কি|name)/i.test(t)) {
        return bn ? ('হ্যালো আমি ' + bot.name + ', আপনি কে?') : ('Hi ami ' + bot.name + ', apni ke?');
    }

    if (/(student|ছাত্র|স্টুডেন্ট|porashona|পড়াশোনা|chakri|চাকরি|job|কাজ)/i.test(t)) {
        const jobsBn = ['আমি চাকরি করি, একটা প্রাইভেট কোম্পানিতে', 'আমি বাহিরে থাকি, কাজের সূত্রে আছি', bot.job];
        const jobsEn = ['Ami chakri kori, ekta private company te', 'Ami bahire thaki, kajer sutre achi', 'Honours e pori'];
        const list = bn ? jobsBn : jobsEn;
        return list[Math.floor(Math.random() * list.length)];
    }

    if (/(basa|বাসা|kothay|kothai|কোথায়|কোথায়|bari|বাড়ি|thako|থাকো|জেলা|district|ghurcho|ঘুরছো|khabar|খাবার|family|পরিবার)/i.test(t)) {
        botAskCount++;
        if (botAskCount === 1) return bn ? 'জায়গা দিয়ে কি করবে?' : 'Jayga diye ki korbe?';
        if (botAskCount === 2) return bn ? 'তোমাকে কেন বলবো?' : 'Tomake keno bolbo?';
        if (botAskCount === 3) return bn ? ('আচ্ছা, আমি ' + bot.area + ' থাকি। আমাদের পরিবারে ' + bot.fam + '।') : ('Accha, ami ' + bot.area + ' thaki.');
        if (botAskCount === 4) return bn ? ('আমি ' + bot.dists + ' জেলায় গেছি। ' + bot.places + ' ঘুরছি।') : ('Ami ' + bot.dists + ' jelay gechi.');
        return bn ? ('এখানে ' + bot.food + ' খাইছি। এখানকার মানুষ বলে—"' + bot.dialect + '"।') : ('Ekhane ' + bot.food + ' khaichi.');
    }

    if (!bn) {
        if (/\bvallo\b/i.test(t)) return "Haha 'valo' hobe 😄";
        if (/\btomi\b|\btmi\b/i.test(t)) return "Ota 'tumi' hobe 😂";
        if (/\bkamon\b/i.test(t)) return "Banan 'kemon' hobe 😅";
        if (/\baco\b|\baso\b/i.test(t)) return "Ota 'acho' hobe 😆";
    }

    botAskCount++;
    if (botAskCount >= 3) return bn ? 'তোমাদের ওখানে কী কী আছে? আমি কি যেতে পারি?' : 'Tomader okhane ki ki ache? Ami ki jete pari?';
    return bn ? 'আচ্ছা, তারপর বলো?' : 'Accha, tarpor bolo?';
}

function calculateTypingDuration(replyText) {
    const words = replyText.trim().split(/\s+/).length;
    const isBn = isBanglaScript(replyText);
    const perWordMs = isBn ? (1000 + Math.random() * 500) : (800 + Math.random() * 200);
    return Math.max(1500, Math.round(words * perWordMs));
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
    renderSavedChats();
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
    renderSavedChats();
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
    ['home-screen', 'waiting-screen', 'login-screen', 'chat-screen'].forEach(id => {
        const el = document.getElementById(id); el.classList.add('hidden'); el.classList.remove('flex');
    });
    const target = document.getElementById(screenId); target.classList.remove('hidden'); target.classList.add('flex');
}

function backToHome() {
    clearTimeout(botReplyTimer);
    showScreen('home-screen');
    renderSavedChats();
}

function getStoredChats() {
    try { return JSON.parse(localStorage.getItem('tf_saved_chats') || '{}'); } catch (e) { return {}; }
}
function saveMessageToHistory(partnerKey, partnerName, msgObj, botObj) {
    const chats = getStoredChats();
    if (!chats[partnerKey]) chats[partnerKey] = { name: partnerName, messages: [], isBot: !!botObj, botData: botObj || null };
    chats[partnerKey].messages.push(msgObj);
    localStorage.setItem('tf_saved_chats', JSON.stringify(chats));
}
function renderSavedChats() {
    const box = document.getElementById('saved-chats-list');
    const chats = getStoredChats();
    const keys = Object.keys(chats);
    if (keys.length === 0) {
        box.innerHTML = '<p class="text-slate-400 text-center py-2">কোনো পুরনো চ্যাট নেই</p>';
        return;
    }
    box.innerHTML = keys.reverse().map(k => {
        const c = chats[k];
        const lastMsg = c.messages[c.messages.length - 1];
        const preview = lastMsg ? (lastMsg.audio ? '🎤 Voice message' : lastMsg.message) : '';
        return '<div onclick="openSavedChat(\'' + k + '\')" class="p-2 bg-white rounded-lg border border-slate-200 hover:bg-pink-50 cursor-pointer flex justify-between items-center"><div><p class="font-bold text-slate-700">' + c.name + '</p><p class="text-[11px] text-slate-400 truncate max-w-[180px]">' + preview + '</p></div><span class="text-pink-500 font-bold">Chat →</span></div>';
    }).join('');
}
function openSavedChat(partnerKey) {
    const chats = getStoredChats();
    const c = chats[partnerKey];
    if (!c) return;
    partnerIdGlobal = partnerKey;
    partnerNickname = c.name;
    isBotChat = c.isBot;
    currentBot = c.botData;
    currentRoomId = c.isBot ? null : partnerKey;

    document.getElementById('partner-label').innerText = '💬 ' + nickname + ' ↔ ' + partnerNickname;
    document.getElementById('messages-box').innerHTML = '';
    c.messages.forEach(m => appendMessageUI(m));

    if (isUserBlocked(partnerKey)) {
        handleChatEnded(partnerNickname + ' ব্লক করা আছে।', true);
    } else {
        document.getElementById('ended-banner').classList.add('hidden');
        document.getElementById('chat-form').classList.remove('hidden');
    }
    showScreen('chat-screen');
}

function getBlockedList() {
    try { return JSON.parse(localStorage.getItem('tf_blocked_users') || '{}'); } catch (e) { return {}; }
}
function isUserBlocked(id) { return !!getBlockedList()[id]; }

function blockCurrentPartner() {
    if (!partnerIdGlobal) return;
    const list = getBlockedList();
    list[partnerIdGlobal] = partnerNickname;
    localStorage.setItem('tf_blocked_users', JSON.stringify(list));
    if (currentRoomId) supabaseClient.rpc('block_and_report_partner', { target_room_id: currentRoomId, report_reason: null });
    handleChatEnded(partnerNickname + '-কে ব্লক করা হয়েছে।', true);
}

function unblockCurrentPartner() {
    if (!partnerIdGlobal) return;
    const list = getBlockedList();
    delete list[partnerIdGlobal];
    localStorage.setItem('tf_blocked_users', JSON.stringify(list));
    document.getElementById('ended-banner').classList.add('hidden');
    document.getElementById('chat-form').classList.remove('hidden');
}

function openBlockedModal() {
    const list = getBlockedList();
    const box = document.getElementById('blocked-list-box');
    const keys = Object.keys(list);
    if (keys.length === 0) {
        box.innerHTML = '<p class="text-slate-400 text-center py-3">কেউ ব্লক লিস্টে নেই</p>';
    } else {
        box.innerHTML = keys.map(k => '<div class="flex justify-between items-center p-2 bg-slate-50 rounded-lg border"><span>' + list[k] + '</span><button onclick="unblockById(\'' + k + '\')" class="px-2.5 py-1 bg-emerald-500 text-white rounded-md font-bold">Unblock</button></div>').join('');
    }
    document.getElementById('blocked-modal').classList.remove('hidden');
}

function unblockById(id) {
    const list = getBlockedList();
    delete list[id];
    localStorage.setItem('tf_blocked_users', JSON.stringify(list));
    openBlockedModal();
}

async function startOpenChat() {
    clearTimeout(botWaitTimer); clearTimeout(botReplyTimer); isBotChat = false;
    const inputName = document.getElementById('open-nickname').value.trim();
    if (inputName) nickname = inputName;
    else if (!nickname) nickname = 'Friend #' + Math.floor(100 + Math.random() * 900);
    document.getElementById('user-badge').innerText = 'You: ' + nickname;
    await saveNicknameToDB(nickname);

    showScreen('waiting-screen');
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

async function cancelMatching() {
    clearTimeout(botWaitTimer);
    if (roomSubscription) supabaseClient.removeChannel(roomSubscription);
    if (currentUser) await supabaseClient.from('chat_queue').delete().eq('user_id', currentUser.id);
    showScreen('home-screen');
}

function startBotSession() {
    isBotChat = true; botAskCount = 0;
    const availableBots = BOT_PROFILES.filter(b => !isUserBlocked('bot_' + b.name));
    currentBot = availableBots[Math.floor(Math.random() * availableBots.length)] || BOT_PROFILES[0];
    partnerNickname = currentBot.name.trim();
    partnerIdGlobal = 'bot_' + partnerNickname;

    document.getElementById('partner-label').innerText = '💬 ' + nickname + ' ↔ ' + partnerNickname;
    document.getElementById('typing-indicator').classList.add('hidden');
    document.getElementById('messages-box').innerHTML = '<div class="text-center text-xs text-slate-500 my-2">🎉 আপনি (<b>' + nickname + '</b>) এবং <b>' + partnerNickname + '</b> যুক্ত হয়েছেন!</div>';
    document.getElementById('ended-banner').classList.add('hidden');
    document.getElementById('chat-form').classList.remove('hidden');
    showScreen('chat-screen');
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
    partnerIdGlobal = partnerId;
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
    document.getElementById('messages-box').innerHTML = '<div class="text-center text-xs text-slate-500 my-2">🎉 আপনি (<b>' + nickname + '</b>) এবং <b>' + partnerNickname + '</b> যুক্ত হয়েছেন!</div>';
    document.getElementById('ended-banner').classList.add('hidden');
    document.getElementById('chat-form').classList.remove('hidden');
    showScreen('chat-screen'); subscribeToRoomEvents(roomId);
}

function subscribeToRoomEvents(roomId) {
    if (messageSubscription) supabaseClient.removeChannel(messageSubscription);
    messageSubscription = supabaseClient.channel('chat-room-' + roomId)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: 'room_id=eq.' + roomId }, payload => {
            document.getElementById('typing-indicator').classList.add('hidden');
            const m = payload.new;
            const isAudio = m.message && m.message.startsWith('data:audio/');
            const msgObj = isAudio ? { user_id: m.user_id, audio: m.message } : { user_id: m.user_id, message: m.message };
            appendMessageUI(msgObj);
            saveMessageToHistory(roomId, partnerNickname, msgObj, null);
        })
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rooms', filter: 'id=eq.' + roomId }, payload => {
            if (payload.new.status === 'ended') handleChatEnded('বন্ধু চ্যাট থেকে বেরিয়ে গেছেন।', false);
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

async function toggleVoiceRecord() {
    const btn = document.getElementById('voice-btn');
    if (!isRecording) {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorder = new MediaRecorder(stream);
            audioChunks = [];
            mediaRecorder.ondataavailable = e => { if (e.data.size > 0) audioChunks.push(e.data); };
            mediaRecorder.onstop = () => {
                const blob = new Blob(audioChunks, { type: 'audio/webm' });
                const reader = new FileReader();
                reader.onloadend = async () => {
                    const base64Audio = reader.result;
                    await sendVoicePayload(base64Audio);
                };
                reader.readAsDataURL(blob);
                stream.getTracks().forEach(t => t.stop());
            };
            mediaRecorder.start();
            isRecording = true;
            btn.innerText = '⏹️';
            btn.classList.add('bg-rose-500', 'text-white');
        } catch (err) {
            alert('মাইক্রোফোন অনুমতি দিন ভয়েস পাঠানোর জন্য।');
        }
    } else {
        mediaRecorder.stop();
        isRecording = false;
        btn.innerText = '🎤';
        btn.classList.remove('bg-rose-500', 'text-white');
    }
}

async function sendVoicePayload(base64Audio) {
    if (isBotChat) {
        const msgObj = { user_id: currentUser.id, audio: base64Audio };
        appendMessageUI(msgObj);
        saveMessageToHistory(partnerIdGlobal, partnerNickname, msgObj, currentBot);
        triggerBotReply('voice pathaisi');
        return;
    }
    if (currentRoomId) {
        await supabaseClient.from('chat_messages').insert({ room_id: currentRoomId, user_id: currentUser.id, message: base64Audio });
    }
}

function triggerBotReply(userText) {
    const el = document.getElementById('typing-indicator');
    clearTimeout(botReplyTimer);
    const reply = getSmartBotReply(userText, currentBot);
    const typeDuration = calculateTypingDuration(reply);

    setTimeout(() => {
        if (!isBotChat) return;
        el.innerText = partnerNickname + ' typing...';
        el.classList.remove('hidden');

        botReplyTimer = setTimeout(() => {
            el.classList.add('hidden');
            if (isBotChat) {
                const botMsgObj = { user_id: 'bot', message: reply };
                appendMessageUI(botMsgObj);
                saveMessageToHistory(partnerIdGlobal, partnerNickname, botMsgObj, currentBot);
            }
        }, typeDuration);
    }, 1000);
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
        const myMsgObj = { user_id: currentUser.id, message: text };
        appendMessageUI(myMsgObj);
        saveMessageToHistory(partnerIdGlobal, partnerNickname, myMsgObj, currentBot);
        triggerBotReply(text);
        return;
    }

    const { error } = await supabaseClient.from('chat_messages').insert({ room_id: currentRoomId, user_id: currentUser.id, message: text });
    if (error) alert('মেসেজ যায়নি: ' + error.message);
}

function appendMessageUI(msg) {
    const box = document.getElementById('messages-box');
    const isMe = currentUser && msg.user_id === currentUser.id;
    const wrapper = document.createElement('div');
    wrapper.className = 'flex flex-col ' + (isMe ? 'items-end' : 'items-start');
    const nameTag = document.createElement('span');
    nameTag.className = 'text-[10px] text-slate-400 mb-0.5 px-1 font-medium';
    nameTag.innerText = isMe ? nickname : partnerNickname;
    const bubble = document.createElement('div');
    bubble.className = 'max-w-[75%] px-3.5 py-2 rounded-2xl text-sm ' + (isMe ? 'bg-pink-500 text-white rounded-br-none' : 'bg-white border border-slate-200 rounded-bl-none');

    if (msg.audio) {
        const audio = document.createElement('audio');
        audio.controls = true;
        audio.src = msg.audio;
        audio.className = 'h-8 max-w-[200px]';
        bubble.appendChild(audio);
    } else {
        bubble.innerText = msg.message || '';
    }

    wrapper.appendChild(nameTag); wrapper.appendChild(bubble); box.appendChild(wrapper); box.scrollTop = box.scrollHeight;
}

async function nextStranger() {
    clearTimeout(botReplyTimer);
    if (isBotChat) { isBotChat = false; startOpenChat(); return; }
    if (!currentRoomId) return;
    const oldRoom = currentRoomId; currentRoomId = null;
    await supabaseClient.rpc('end_chat', { target_room_id: oldRoom });
    startOpenChat();
}

function handleChatEnded(reasonText, showUnblock) {
    currentRoomId = null; isBotChat = false;
    document.getElementById('typing-indicator').classList.add('hidden');
    document.getElementById('ended-reason').innerText = reasonText || 'চ্যাটটি শেষ হয়ে গেছে।';
    document.getElementById('chat-form').classList.add('hidden');
    document.getElementById('ended-banner').classList.remove('hidden');
    const ubBtn = document.getElementById('unblock-inline-btn');
    if (showUnblock) ubBtn.classList.remove('hidden');
    else ubBtn.classList.add('hidden');
}

window.addEventListener('beforeunload', () => {
    if (currentRoomId) supabaseClient.rpc('end_chat', { target_room_id: currentRoomId });
    if (currentUser) supabaseClient.from('chat_queue').delete().eq('user_id', currentUser.id);
});

initAuth();(function setupHideNameOption() {
    const nickInput = document.getElementById('open-nickname');
    if (!nickInput) return;
    nickInput.value = '';
    nickname = '';

    const label = document.createElement('label');
    label.className = 'flex items-center justify-center gap-2 text-xs text-slate-600 cursor-pointer select-none py-1';
    label.innerHTML = '<input id="hide-name-toggle" type="checkbox" class="w-4 h-4 accent-pink-500 rounded"><span>নাম হাইড রাখুন (Hide Name / Anonymous) 🕵️</span>';
    nickInput.parentNode.insertBefore(label, nickInput.nextSibling);

    const toggle = document.getElementById('hide-name-toggle');
    toggle.onchange = function() {
        if (toggle.checked) {
            nickInput.value = '';
            nickInput.disabled = true;
            nickInput.placeholder = 'আপনার নাম হাইড করা আছে 🕵️';
        } else {
            nickInput.disabled = false;
            nickInput.placeholder = 'নিকনেম দিন (না দিলেও সমস্যা নেই)';
        }
    };

    const origStart = startOpenChat;
    startOpenChat = async function() {
        const val = nickInput.value.trim();
        if (toggle.checked || !val) {
            nickname = 'Anonymous';
            nickInput.value = '';
        } else {
            nickname = val;
        }
        await origStart();
    };
})();

// ১. নাম হাইড রাখা (Anonymous) ও বটের নামও হাইড রাখা
(function setupHideNameFeature() {
    const nickInput = document.getElementById('open-nickname');
    const startBtn = document.querySelector('#home-screen button[onclick="startOpenChat()"]');
    if (!nickInput || !startBtn) return;

    setTimeout(() => { nickInput.value = ''; nickname = ''; }, 500);

    const label = document.createElement('label');
    label.className = 'flex items-center justify-center gap-2 text-xs text-slate-600 cursor-pointer select-none py-1';
    label.innerHTML = '<input id="hide-name-toggle" type="checkbox" class="w-4 h-4 accent-pink-500 rounded"><span>নাম হাইড রাখুন (Anonymous) 🕵️</span>';
    nickInput.parentNode.insertBefore(label, nickInput.nextSibling);

    const toggle = document.getElementById('hide-name-toggle');
    toggle.addEventListener('change', function() {
        if (toggle.checked) {
            nickInput.value = '';
            nickInput.disabled = true;
            nickInput.placeholder = 'আপনার নাম হাইড করা আছে 🕵️';
        } else {
            nickInput.disabled = false;
            nickInput.placeholder = 'নিকনেম দিন (না দিলেও সমস্যা নেই)';
        }
    });

    startBtn.removeAttribute('onclick');
    startBtn.addEventListener('click', async function() {
        const val = nickInput.value.trim();
        if (toggle.checked || !val) {
            nickname = 'Anonymous';
            nickInput.value = '';
        } else {
            nickname = val;
        }
        await startOpenChat();
    });
})();

// ২. নাম দেখার রিকোয়েস্ট (Ask Name / Reveal Name)
let nameRevealed = false;
(function setupNameRevealButton() {
    const blockBtn = document.querySelector('#chat-screen button[onclick="blockCurrentPartner()"]');
    if (!blockBtn) return;

    const askBtn = document.createElement('button');
    askBtn.type = 'button';
    askBtn.id = 'ask-name-btn';
    askBtn.className = 'px-2.5 py-1 bg-pink-50 hover:bg-pink-100 text-pink-600 border border-pink-200 rounded-lg font-semibold';
    askBtn.innerText = '👁️ Ask Name';
    blockBtn.parentNode.insertBefore(askBtn, blockBtn);

    askBtn.onclick = function() {
        if (nameRevealed) { alert('নাম আগেই প্রকাশ করা হয়েছে!'); return; }
        askBtn.disabled = true;
        askBtn.innerText = '⏳ Sent...';

        if (isBotChat && currentBot) {
            appendMessageUI({ user_id: currentUser.id, message: '👁️ আমি আপনার আসল নাম দেখতে চাই (Name Reveal Request)।' });
            const el = document.getElementById('typing-indicator');
            el.innerText = 'Anonymous typing...';
            el.classList.remove('hidden');

            setTimeout(() => {
                el.classList.add('hidden');
                nameRevealed = true;
                partnerNickname = currentBot.name.trim();
                document.getElementById('partner-label').innerText = '💬 ' + nickname + ' ↔ ' + partnerNickname;
                askBtn.innerText = '✅ ' + partnerNickname;
                appendMessageUI({ user_id: 'bot', message: '✅ রিকোয়েস্ট এক্সেপ্ট করা হয়েছে! আমার নাম ' + partnerNickname + '।' });
            }, 3000);
        } else if (messageSubscription && currentRoomId) {
            messageSubscription.send({ type: 'broadcast', event: 'name_request', payload: { user_id: currentUser.id, name: nickname } });
            appendMessageUI({ user_id: currentUser.id, message: '👁️ আপনি নাম দেখার রিকোয়েস্ট পাঠিয়েছেন।' });
        }
    };
})();

// বট চ্যাট শুরু হলে বটের নাম Anonymous রাখা ও বাটন রিসেট করা
const origStartBotSession = startBotSession;
startBotSession = function() {
    nameRevealed = false;
    const btn = document.getElementById('ask-name-btn');
    if (btn) { btn.disabled = false; btn.innerText = '👁️ Ask Name'; }
    origStartBotSession();
    partnerNickname = 'Anonymous';
    document.getElementById('partner-label').innerText = '💬 ' + nickname + ' ↔ Anonymous';
    document.getElementById('messages-box').innerHTML = '<div class="text-center text-xs text-slate-500 my-2">🎉 আপনি (<b>' + nickname + '</b>) এবং <b>Anonymous</b> যুক্ত হয়েছেন!</div>';
};

// ৩. চ্যাট শেষে Save অথবা Delete & Next অপশন পপ-আপ
(function setupSaveOrDeletePrompt() {
    const modal = document.createElement('div');
    modal.id = 'save-delete-modal';
    modal.className = 'hidden fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50';
    modal.innerHTML = `
        <div class="bg-white rounded-2xl max-w-xs w-full p-5 text-center space-y-4 shadow-2xl">
            <div class="text-3xl">💬</div>
            <h3 class="font-bold text-base text-slate-800">চ্যাটটি কি সেভ রাখতে চান?</h3>
            <p class="text-xs text-slate-500">Save করলে আগের চ্যাট লিস্টে জমা থাকবে, আর Delete করলে মুছে গিয়ে নতুন চ্যাটে চলে যাবে।</p>
            <div class="flex gap-2">
                <button id="btn-keep-chat" class="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold py-2.5 rounded-xl">💾 Save & Next</button>
                <button id="btn-del-chat" class="flex-1 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold py-2.5 rounded-xl">🗑️ Delete & Next</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    const origNext = nextStranger;
    nextStranger = function() {
        modal.classList.remove('hidden');
    };

    document.getElementById('btn-keep-chat').onclick = async function() {
        modal.classList.add('hidden');
        await origNext();
    };

    document.getElementById('btn-del-chat').onclick = async function() {
        modal.classList.add('hidden');
        if (partnerIdGlobal) {
            const chats = getStoredChats();
            delete chats[partnerIdGlobal];
            localStorage.setItem('tf_saved_chats', JSON.stringify(chats));
        }
        await origNext();
    };
})();
// চ্যাটের উপরে স্পষ্ট Close/End বাটন ও ব্যাক বাটনে Save/Delete অপশন যুক্ত করা
(function setupCloseAndSaveOption() {
    const blockBtn = document.querySelector('#chat-screen button[onclick="blockCurrentPartner()"]');
    const backBtn = document.querySelector('#chat-screen button[onclick="backToHome()"]');
    const modal = document.getElementById('save-delete-modal');
    if (!blockBtn || !modal) return;

    // উপরে ডানপাশে লাল রঙের "✕ End" বাটন তৈরি করা
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'px-2.5 py-1 bg-rose-500 hover:bg-rose-600 text-white rounded-lg font-semibold';
    closeBtn.innerText = '✕ End';
    blockBtn.parentNode.appendChild(closeBtn);

    closeBtn.onclick = function() {
        modal.classList.remove('hidden');
    };

    // বামপাশের তীর (←) বাটনে চাপলেও Save/Delete অপশন দেখাবে
    if (backBtn) {
        backBtn.removeAttribute('onclick');
        backBtn.onclick = function() {
            modal.classList.remove('hidden');
        };
    }

    // পপ-আপের ভেতরে শুধু "Save & Exit" এবং "Delete & Exit" বাটন যোগ করা
    const btnGroup = modal.querySelector('.flex.gap-2');
    if (btnGroup) {
        btnGroup.className = 'flex flex-col gap-2';
        btnGroup.innerHTML = '<button id="btn-save-exit" class="w-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold py-2.5 rounded-xl">💾 Save রাখুন (হোমে ফিরে যান)</button>' +
            '<button id="btn-del-exit" class="w-full bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold py-2.5 rounded-xl">🗑️ Delete করে দিন (হোমে যান)</button>' +
            '<button id="btn-del-next-new" class="w-full bg-pink-500 hover:bg-pink-600 text-white text-xs font-bold py-2.5 rounded-xl">🔄 Delete করে নতুন চ্যাটে যান</button>';

        document.getElementById('btn-save-exit').onclick = function() {
            modal.classList.add('hidden');
            backToHome();
        };

        document.getElementById('btn-del-exit').onclick = function() {
            modal.classList.add('hidden');
            if (partnerIdGlobal) {
                const chats = getStoredChats();
                delete chats[partnerIdGlobal];
                localStorage.setItem('tf_saved_chats', JSON.stringify(chats));
            }
            backToHome();
        };

        document.getElementById('btn-del-next-new').onclick = async function() {
            modal.classList.add('hidden');
            if (partnerIdGlobal) {
                const chats = getStoredChats();
                delete chats[partnerIdGlobal];
                localStorage.setItem('tf_saved_chats', JSON.stringify(chats));
            }
            isBotChat = false;
            await startOpenChat();
        };
    }
})();
(function setupCloseAndSaveOption() {
    const blockBtn = document.querySelector('#chat-screen button[onclick="blockCurrentPartner()"]');
    const backBtn = document.querySelector('#chat-screen button[onclick="backToHome()"]');
    const modal = document.getElementById('save-delete-modal');
    if (!blockBtn || !modal) return;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'px-2.5 py-1 bg-rose-500 hover:bg-rose-600 text-white rounded-lg font-semibold';
    closeBtn.innerText = '✕ End';
    blockBtn.parentNode.appendChild(closeBtn);

    closeBtn.onclick = function() {
        modal.classList.remove('hidden');
    };

    if (backBtn) {
        backBtn.removeAttribute('onclick');
        backBtn.onclick = function() {
            modal.classList.remove('hidden');
        };
    }

    const box = modal.querySelector('div');
    if (box) {
        box.innerHTML = '<div class="text-3xl">💬</div>' +
            '<h3 class="font-bold text-base text-slate-800">চ্যাটটি কি সেভ রাখতে চান?</h3>' +
            '<p class="text-xs text-slate-500">Save করলে হোমের লিস্টে জমা থাকবে, আর Delete করলে মুছে যাবে।</p>' +
            '<div class="flex flex-col gap-2 pt-1">' +
            '<button id="btn-save-exit" class="w-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold py-2.5 rounded-xl">💾 Save রাখুন (হোমে ফিরে যান)</button>' +
            '<button id="btn-del-exit" class="w-full bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold py-2.5 rounded-xl">🗑️ Delete করে দিন (হোমে যান)</button>' +
            '<button id="btn-del-next-new" class="w-full bg-pink-500 hover:bg-pink-600 text-white text-xs font-bold py-2.5 rounded-xl">🔄 Delete করে নতুন চ্যাটে যান</button>' +
            '</div>';

        document.getElementById('btn-save-exit').onclick = function() {
            modal.classList.add('hidden');
            backToHome();
        };

        document.getElementById('btn-del-exit').onclick = function() {
            modal.classList.add('hidden');
            if (partnerIdGlobal) {
                const chats = getStoredChats();
                delete chats[partnerIdGlobal];
                localStorage.setItem('tf_saved_chats', JSON.stringify(chats));
            }
            backToHome();
        };

        document.getElementById('btn-del-next-new').onclick = async function() {
            modal.classList.add('hidden');
            if (partnerIdGlobal) {
                const chats = getStoredChats();
                delete chats[partnerIdGlobal];
                localStorage.setItem('tf_saved_chats', JSON.stringify(chats));
            }
            isBotChat = false;
            await startOpenChat();
        };
    }
})();
// হোম স্ক্রিনের পুরনো সেভ চ্যাট লিস্টে প্রতিটি চ্যাটের পাশে Delete বাটন যুক্ত করা
function deleteSavedChatById(e, partnerKey) {
    e.stopPropagation();
    const chats = getStoredChats();
    delete chats[partnerKey];
    localStorage.setItem('tf_saved_chats', JSON.stringify(chats));
    renderSavedChats();
}

renderSavedChats = function() {
    const box = document.getElementById('saved-chats-list');
    const chats = getStoredChats();
    const keys = Object.keys(chats);
    if (keys.length === 0) {
        box.innerHTML = '<p class="text-slate-400 text-center py-2">কোনো পুরনো চ্যাট নেই</p>';
        return;
    }
    box.innerHTML = keys.reverse().map(k => {
        const c = chats[k];
        const lastMsg = c.messages[c.messages.length - 1];
        const preview = lastMsg ? (lastMsg.audio ? '🎤 Voice message' : lastMsg.message) : '';
        return '<div onclick="openSavedChat(\'' + k + '\')" class="p-2 bg-white rounded-lg border border-slate-200 hover:bg-pink-50 cursor-pointer flex justify-between items-center gap-2">' +
            '<div class="overflow-hidden"><p class="font-bold text-slate-700 truncate">' + c.name + '</p><p class="text-[11px] text-slate-400 truncate max-w-[140px]">' + preview + '</p></div>' +
            '<div class="flex items-center gap-1.5 shrink-0">' +
            '<span class="text-pink-500 font-bold text-[11px]">Chat</span>' +
            '<button type="button" onclick="deleteSavedChatById(event, \'' + k + '\')" title="Delete Chat" class="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-md font-bold text-[11px]">🗑️</button>' +
            '</div></div>';
    }).join('');
};

renderSavedChats();
// পাসওয়ার্ড রিকভারি (Forgot Password & Reset Password) সিস্টেম
(function setupPasswordRecovery() {
    const loginForm = document.querySelector('#login-screen form');
    if (!loginForm) return;

    // ১. লগইন বাটনের নিচে "Forgot Password?" লিংক তৈরি করা
    const forgotBtn = document.createElement('button');
    forgotBtn.type = 'button';
    forgotBtn.className = 'text-xs text-pink-600 font-semibold hover:underline block mx-auto pt-1';
    forgotBtn.innerText = 'পাসওয়ার্ড ভুলে গেছেন? (Forgot Password)';
    loginForm.appendChild(forgotBtn);

    forgotBtn.onclick = async function() {
        const emailInput = document.getElementById('auth-email');
        const email = emailInput.value.trim() || prompt('আপনার অ্যাকাউন্টের Gmail ঠিকানা লিখুন:');
        if (!email) return;

        forgotBtn.disabled = true;
        forgotBtn.innerText = 'রিসেট লিংক পাঠানো হচ্ছে...';

        const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + window.location.pathname
        });

        forgotBtn.disabled = false;
        forgotBtn.innerText = 'পাসওয়ার্ড ভুলে গেছেন? (Forgot Password)';

        if (error) {
            alert('❌ সমস্যা হয়েছে: ' + error.message);
        } else {
            alert('✅ আপনার Gmail (' + email + ')-এ পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে! ইনবক্স বা Spam ফোল্ডার চেক করে লিংকে ক্লিক করুন।');
        }
    };

    // ২. ইমেইলের রিসেট লিংকে ক্লিক করে ফিরে এলে নতুন পাসওয়ার্ড সেট করার পপ-আপ দেখানো
    supabaseClient.auth.onAuthStateChange((event) => {
        if (event === 'PASSWORD_RECOVERY') {
            const modal = document.createElement('div');
            modal.id = 'reset-pass-modal';
            modal.className = 'fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50';
            modal.innerHTML = '<div class="bg-white rounded-2xl max-w-xs w-full p-5 text-center space-y-3 shadow-2xl">' +
                '<div class="text-3xl">🔐</div>' +
                '<h3 class="font-bold text-base text-slate-800">নতুন পাসওয়ার্ড দিন</h3>' +
                '<input id="new-recovery-pass" type="password" minlength="6" placeholder="নতুন পাসওয়ার্ড (৬+ অক্ষর)" class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-center">' +
                '<button id="save-new-pass-btn" class="w-full bg-pink-500 hover:bg-pink-600 text-white text-xs font-bold py-2.5 rounded-xl">পাসওয়ার্ড সেভ করুন ✅</button>' +
                '</div>';
            document.body.appendChild(modal);

            document.getElementById('save-new-pass-btn').onclick = async function() {
                const newPassword = document.getElementById('new-recovery-pass').value;
                if (!newPassword || newPassword.length < 6) {
                    alert('কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড দিন।');
                    return;
                }
                const { error } = await supabaseClient.auth.updateUser({ password: newPassword });
                if (error) {
                    alert('❌ ' + error.message);
                } else {
                    alert('🎉 পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!');
                    modal.remove();
                    showScreen('home-screen');
                }
            };
        }
    });
})();
// পেজ রিফ্রেশ করলে ইউজার যে স্ক্রিনে বা চ্যাটে ছিল ঠিক সেখানেই ধরে রাখা
(function preserveCurrentScreenOnRefresh() {
    const origShowScreen = showScreen;
    showScreen = function(screenId) {
        origShowScreen(screenId);
        if (screenId !== 'waiting-screen') {
            sessionStorage.setItem('tf_last_screen', screenId);
        }
        if (screenId === 'chat-screen' && partnerIdGlobal) {
            sessionStorage.setItem('tf_active_partner', partnerIdGlobal);
        } else if (screenId === 'home-screen') {
            sessionStorage.removeItem('tf_active_partner');
        }
    };

    window.addEventListener('load', function() {
        setTimeout(() => {
            const lastScreen = sessionStorage.getItem('tf_last_screen');
            const activePartner = sessionStorage.getItem('tf_active_partner');

            if (lastScreen === 'chat-screen' && activePartner) {
                const chats = getStoredChats();
                if (chats[activePartner]) {
                    openSavedChat(activePartner);
                } else {
                    startOpenChat();
                }
            } else if (lastScreen === 'login-screen') {
                origShowScreen('login-screen');
            }
        }, 400);
    });
})();
// ১. ডাবল End বাটন ঠিক করা এবং স্পষ্ট Back বাটন চালু করা
(function fixHeaderButtons() {
    const header = document.querySelector('#chat-screen > div:first-child');
    if (!header) return;

    // অতিরিক্ত ডাবল End বাটন থাকলে মুছে ফেলা
    const endBtns = Array.from(header.querySelectorAll('button')).filter(b => b.innerText.includes('End'));
    while (endBtns.length > 1) {
        endBtns.pop().remove();
    }

    // বামপাশের Back বাটনটি স্পষ্টভাবে দেখানো এবং সরাসরি হোমে ফেরার কাজ দেওয়া
    const leftDiv = header.querySelector('div:first-child');
    if (leftDiv) {
        let backBtn = leftDiv.querySelector('button');
        if (!backBtn) {
            backBtn = document.createElement('button');
            leftDiv.insertBefore(backBtn, leftDiv.firstChild);
        }
        backBtn.type = 'button';
        backBtn.className = 'px-2.5 py-1 bg-white hover:bg-slate-200 border border-slate-300 rounded-lg font-bold text-slate-700 cursor-pointer';
        backBtn.innerText = '← Back';
        backBtn.removeAttribute('onclick');
        backBtn.onclick = function() {
            clearTimeout(botReplyTimer);
            sessionStorage.removeItem('tf_in_chat');
            showScreen('home-screen');
            renderSavedChats();
        };
    }
})();

// ২. পেজ রিফ্রেশ করলে চ্যাট না কেটে সরাসরি সেই চলমান চ্যাটেই ধরে রাখা
(function keepChatAliveOnRefresh() {
    const origBotSession = startBotSession;
    startBotSession = function() {
        origBotSession();
        sessionStorage.setItem('tf_in_chat', 'bot');
        sessionStorage.setItem('tf_bot_profile', JSON.stringify(currentBot));
        sessionStorage.setItem('tf_bot_partner', partnerNickname);
        sessionStorage.setItem('tf_my_nick', nickname);
    };

    const origOpenSaved = openSavedChat;
    openSavedChat = function(partnerKey) {
        origOpenSaved(partnerKey);
        sessionStorage.setItem('tf_in_chat', 'saved');
        sessionStorage.setItem('tf_saved_key', partnerKey);
        sessionStorage.setItem('tf_my_nick', nickname);
    };

    // পেজ রিফ্রেশ হলে সাথে সাথেই চ্যাট স্ক্রিন ফিরিয়ে আনা
    window.addEventListener('DOMContentLoaded', function() {
        const mode = sessionStorage.getItem('tf_in_chat');
        if (!mode) return;

        setTimeout(() => {
            const savedNick = sessionStorage.getItem('tf_my_nick');
            if (savedNick) nickname = savedNick;

            if (mode === 'saved') {
                const key = sessionStorage.getItem('tf_saved_key');
                if (key && getStoredChats()[key]) {
                    openSavedChat(key);
                    return;
                }
            }
            if (mode === 'bot') {
                const botData = JSON.parse(sessionStorage.getItem('tf_bot_profile') || 'null');
                const pName = sessionStorage.getItem('tf_bot_partner') || 'Anonymous';
                if (botData) {
                    isBotChat = true;
                    currentBot = botData;
                    partnerNickname = pName;
                    partnerIdGlobal = 'bot_' + botData.name;
                    document.getElementById('partner-label').innerText = '💬 ' + nickname + ' ↔ ' + partnerNickname;
                    document.getElementById('ended-banner').classList.add('hidden');
                    document.getElementById('chat-form').classList.remove('hidden');

                    const chats = getStoredChats();
                    const box = document.getElementById('messages-box');
                    box.innerHTML = '<div class="text-center text-xs text-slate-500 my-2">🎉 আপনি (<b>' + nickname + '</b>) এবং <b>' + partnerNickname + '</b> যুক্ত হয়েছেন!</div>';
                    if (chats[partnerIdGlobal]) {
                        chats[partnerIdGlobal].messages.forEach(m => appendMessageUI(m));
                    }
                    showScreen('chat-screen');
                }
            }
        }, 300);
    });
})();
(function finalFixChatHeaderAndRefresh() {
    const header = document.querySelector('#chat-screen > div:first-child');
    if (header) {
        const allBtns = Array.from(header.querySelectorAll('button'));
        let endCount = 0;
        allBtns.forEach(b => {
            if (b.innerText.includes('End')) {
                endCount++;
                if (endCount > 1) b.remove();
            }
        });

        const leftBox = header.querySelector('div:first-child');
        if (leftBox && !document.getElementById('custom-back-btn')) {
            const oldBack = leftBox.querySelector('button');
            if (oldBack) oldBack.remove();

            const backBtn = document.createElement('button');
            backBtn.id = 'custom-back-btn';
            backBtn.type = 'button';
            backBtn.className = 'px-2.5 py-1 bg-white hover:bg-slate-200 border border-slate-300 rounded-lg font-bold text-slate-700 cursor-pointer';
            backBtn.innerText = '← Back';
            backBtn.onclick = function() {
                clearTimeout(botReplyTimer);
                localStorage.removeItem('tf_active_session');
                showScreen('home-screen');
                renderSavedChats();
            };
            leftBox.insertBefore(backBtn, leftBox.firstChild);
        }
    }

    const oldStartBot = startBotSession;
    startBotSession = function() {
        oldStartBot();
        localStorage.setItem('tf_active_session', JSON.stringify({
            type: 'bot',
            bot: currentBot,
            partner: partnerNickname,
            nick: nickname
        }));
    };

    const oldOpenSaved = openSavedChat;
    openSavedChat = function(partnerKey) {
        oldOpenSaved(partnerKey);
        localStorage.setItem('tf_active_session', JSON.stringify({
            type: 'saved',
            key: partnerKey,
            nick: nickname
        }));
    };

    const savedSession = localStorage.getItem('tf_active_session');
    if (savedSession) {
        try {
            const s = JSON.parse(savedSession);
            if (s.nick) nickname = s.nick;
            setTimeout(() => {
                if (s.type === 'saved' && s.key && getStoredChats()[s.key]) {
                    oldOpenSaved(s.key);
                } else if (s.type === 'bot' && s.bot) {
                    isBotChat = true;
                    currentBot = s.bot;
                    partnerNickname = s.partner || 'Anonymous';
                    partnerIdGlobal = 'bot_' + s.bot.name;
                    document.getElementById('partner-label').innerText = '💬 ' + nickname + ' ↔ ' + partnerNickname;
                    document.getElementById('ended-banner').classList.add('hidden');
                    document.getElementById('chat-form').classList.remove('hidden');

                    const chats = getStoredChats();
                    const box = document.getElementById('messages-box');
                    box.innerHTML = '<div class="text-center text-xs text-slate-500 my-2">🎉 আপনি (<b>' + nickname + '</b>) এবং <b>' + partnerNickname + '</b> যুক্ত হয়েছেন!</div>';
                    if (chats[partnerIdGlobal]) {
                        chats[partnerIdGlobal].messages.forEach(m => appendMessageUI(m));
                    }
                    showScreen('chat-screen');
                }
            }, 350);
        } catch (e) {}
    }
})();
(function addReturnToChatOption() {
    const modal = document.getElementById('save-delete-modal');
    if (!modal) return;

    const btnContainer = modal.querySelector('.flex.flex-col.gap-2');
    if (btnContainer && !document.getElementById('btn-resume-chat')) {
        const resumeBtn = document.createElement('button');
        resumeBtn.id = 'btn-resume-chat';
        resumeBtn.type = 'button';
        resumeBtn.className = 'w-full bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold py-2.5 rounded-xl mt-1 cursor-pointer';
        resumeBtn.innerText = '↩️ পুনরায় চ্যাটে চলে যান';
        resumeBtn.onclick = function() {
            modal.classList.add('hidden');
        };
        btnContainer.appendChild(resumeBtn);
    }
})();
// মেসেঞ্জারের মতো Delete for Everyone এবং Delete for You সিস্টেম
(function setupMessageDeleteOptions() {
    const delModal = document.createElement('div');
    delModal.id = 'msg-delete-modal';
    delModal.className = 'hidden fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50';
    delModal.innerHTML = '<div class="bg-white rounded-2xl max-w-xs w-full p-5 text-center space-y-3 shadow-2xl">' +
        '<h3 class="font-bold text-sm text-slate-800">মেসেজটি কীভাবে ডিলিট করতে চান?</h3>' +
        '<div class="flex flex-col gap-2 pt-1">' +
        '<button id="btn-del-everyone" class="w-full bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer">🗑️ Delete for Everyone</button>' +
        '<button id="btn-del-for-you" class="w-full bg-slate-700 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer">👤 Delete for You</button>' +
        '<button id="btn-del-cancel" class="w-full bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold py-2 rounded-xl cursor-pointer">Cancel</button>' +
        '</div></div>';
    document.body.appendChild(delModal);

    let targetWrapper = null;
    let targetBubble = null;
    let targetMsgText = '';
    let targetIsMe = false;

    document.getElementById('btn-del-cancel').onclick = () => delModal.classList.add('hidden');

    // ১. Delete for Everyone
    document.getElementById('btn-del-everyone').onclick = function() {
        delModal.classList.add('hidden');
        if (!targetBubble) return;

        targetBubble.innerHTML = '<span class="italic text-xs opacity-75">🚫 এই মেসেজটি ডিলিট করা হয়েছে</span>';
        const delBtn = targetWrapper.querySelector('.msg-del-trigger');
        if (delBtn) delBtn.remove();

        if (partnerIdGlobal) {
            const chats = getStoredChats();
            if (chats[partnerIdGlobal]) {
                const idx = chats[partnerIdGlobal].messages.findIndex(m => m.message === targetMsgText || (m.audio && targetMsgText === '__AUDIO__'));
                if (idx !== -1) {
                    chats[partnerIdGlobal].messages[idx] = { user_id: targetIsMe ? currentUser.id : 'bot', message: '🚫 এই মেসেজটি ডিলিট করা হয়েছে' };
                    localStorage.setItem('tf_saved_chats', JSON.stringify(chats));
                }
            }
        }

        if (messageSubscription && currentRoomId) {
            messageSubscription.send({
                type: 'broadcast',
                event: 'delete_msg',
                payload: { message: targetMsgText }
            });
        }
    };

    // ২. Delete for You
    document.getElementById('btn-del-for-you').onclick = function() {
        delModal.classList.add('hidden');
        if (!targetWrapper) return;

        targetWrapper.remove();
        if (partnerIdGlobal) {
            const chats = getStoredChats();
            if (chats[partnerIdGlobal]) {
                const idx = chats[partnerIdGlobal].messages.findIndex(m => m.message === targetMsgText || (m.audio && targetMsgText === '__AUDIO__'));
                if (idx !== -1) {
                    chats[partnerIdGlobal].messages.splice(idx, 1);
                    localStorage.setItem('tf_saved_chats', JSON.stringify(chats));
                }
            }
        }
    };

    // প্রতিটি মেসেজের পাশে ডিলিট বাটন যুক্ত করা
    const origAppendUI = appendMessageUI;
    appendMessageUI = function(msg) {
        origAppendUI(msg);
        const box = document.getElementById('messages-box');
        const lastWrapper = box.lastElementChild;
        if (!lastWrapper || !lastWrapper.classList.contains('flex-col')) return;

        const isMe = currentUser && msg.user_id === currentUser.id;
        const bubble = lastWrapper.querySelector('div');
        const msgVal = msg.audio ? '__AUDIO__' : (msg.message || '');

        if (msgVal === '🚫 এই মেসেজটি ডিলিট করা হয়েছে') return;

        const row = document.createElement('div');
        row.className = 'flex items-center gap-1.5 max-w-[85%] ' + (isMe ? 'flex-row-reverse' : 'flex-row');
        bubble.classList.remove('max-w-[75%]');

        const optBtn = document.createElement('button');
        optBtn.type = 'button';
        optBtn.className = 'msg-del-trigger text-[11px] text-slate-400 hover:text-rose-500 px-1 cursor-pointer';
        optBtn.title = 'Delete Message';
        optBtn.innerText = '⋮';
        optBtn.onclick = function() {
            targetWrapper = lastWrapper;
            targetBubble = bubble;
            targetMsgText = msgVal;
            targetIsMe = isMe;
            const everyoneBtn = document.getElementById('btn-del-everyone');
            if (isMe) everyoneBtn.classList.remove('hidden');
            else everyoneBtn.classList.add('hidden');
            delModal.classList.remove('hidden');
        };

        lastWrapper.replaceChild(row, bubble);
        row.appendChild(bubble);
        row.appendChild(optBtn);
    };

    // অপর পাশের ইউজার Delete for Everyone করলে লাইভ আপডেট করা
    const origSub = subscribeToRoomEvents;
    subscribeToRoomEvents = function(roomId) {
        origSub(roomId);
        if (messageSubscription) {
            messageSubscription.on('broadcast', { event: 'delete_msg' }, payload => {
                const delText = payload.payload.message;
                const bubbles = document.querySelectorAll('#messages-box .rounded-2xl');
                bubbles.forEach(b => {
                    if (b.innerText === delText) {
                        b.innerHTML = '<span class="italic text-xs opacity-75">🚫 এই মেসেজটি ডিলিট করা হয়েছে</span>';
                    }
                });
            });
        }
    };
})();
// মেসেঞ্জারের মতো Today / তারিখ হেডার এবং প্রতিটি মেসেজের নিচে Time দেখানো
(function setupMessengerDateAndTime() {
    let lastShownDateLabel = '';

    function getFormattedDateLabel(ts) {
        const d = ts ? new Date(ts) : new Date();
        const now = new Date();
        const isToday = d.toDateString() === now.toDateString();
        const yesterday = new Date(now);
        yesterday.setDate(now.getDate() - 1);
        const isYesterday = d.toDateString() === yesterday.toDateString();

        if (isToday) return 'Today';
        if (isYesterday) return 'Yesterday';
        return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    }

    function getFormattedTime(ts) {
        const d = ts ? new Date(ts) : new Date();
        return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    }

    // মেসেজ সেভ করার সময় বর্তমান তারিখ ও সময় (timestamp) সংরক্ষণ করা
    const origSaveHistory = saveMessageToHistory;
    saveMessageToHistory = function(partnerKey, partnerName, msgObj, botObj) {
        if (!msgObj.timestamp) msgObj.timestamp = Date.now();
        origSaveHistory(partnerKey, partnerName, msgObj, botObj);
    };

    // নতুন চ্যাট খুললে তারিখ রিসেট করা
    const origOpenSaved = openSavedChat;
    openSavedChat = function(partnerKey) {
        lastShownDateLabel = '';
        origOpenSaved(partnerKey);
    };
    const origStartBot = startBotSession;
    startBotSession = function() {
        lastShownDateLabel = '';
        origStartBot();
    };
    const origEnterRoom = enterChatRoom;
    enterChatRoom = async function(roomId) {
        lastShownDateLabel = '';
        await origEnterRoom(roomId);
    };

    // প্রতিটি মেসেজের উপরে Today/তারিখ এবং নিচে Time দেখানো
    const origAppend = appendMessageUI;
    appendMessageUI = function(msg) {
        const box = document.getElementById('messages-box');
        const ts = msg.timestamp || (msg.created_at ? new Date(msg.created_at).getTime() : Date.now());
        const dateLabel = getFormattedDateLabel(ts);

        if (dateLabel !== lastShownDateLabel) {
            lastShownDateLabel = dateLabel;
            const dateBadge = document.createElement('div');
            dateBadge.className = 'flex justify-center my-2';
            dateBadge.innerHTML = '<span class="px-3 py-0.5 bg-slate-200/80 text-slate-600 text-[11px] font-semibold rounded-full shadow-2xs">' + dateLabel + '</span>';
            box.appendChild(dateBadge);
        }

        origAppend(msg);

        const lastWrapper = box.lastElementChild;
        if (lastWrapper && lastWrapper.classList.contains('flex-col')) {
            const timeTag = document.createElement('span');
            timeTag.className = 'text-[9px] text-slate-400 mt-0.5 px-1';
            timeTag.innerText = getFormattedTime(ts);
            lastWrapper.appendChild(timeTag);
            box.scrollTop = box.scrollHeight;
        }
    };
})();
// ১. বাংলা ও বাংলিশ ভুল বানান নরমালাইজার (Normalizer)
function normalizeBanglishAndSpelling(text) {
    let t = text.trim().toLowerCase();
    const corrections = [
        [/তুমি কোতায়|tumi kotay|tumi kothai|tomi kothay/gi, 'তুমি কোথায়'],
        [/কি অবস্তা|ki obosta|ki obostha|kemon acho|kamon aco/gi, 'কী অবস্থা'],
        [/কি করো|ki koro|ki korcho|ki korso/gi, 'কী করো'],
        [/তুমার বাসা কই|tomar basha koi|tomar basa koi|basa kothay/gi, 'তোমার বাসা কোথায়'],
        [/ভাল আছ|valo acho|vallo aco|bhalo acho/gi, 'ভালো আছো'],
        [/কতা বল|kotha bolo|kotha bol/gi, 'কথা বলো'],
        [/ভয়েস দাও|ভয়েস দাও|voice dao|voice dau/gi, 'ভয়েস মেসেজ দাও'],
        [/তুমি কি বট|tumi ki bot|tmi ki bot/gi, 'তুমি কি বট'],
        [/পরিচয় কি|পরিচয় কি|porichoy ki|nam ki/gi, 'তোমার পরিচয় কী'],
        [/কি খাইছ|ki khaicho|ki khaiso|khabar khaicho/gi, 'কী খেয়েছো']
    ];
    corrections.forEach(([pattern, standard]) => {
        if (pattern.test(t)) t += ' ' + standard;
    });
    return t;
}

// ২. ৮০টি পূর্ণাঙ্গ চরিত্রের তথ্য ও স্মার্ট উত্তর যুক্ত করা
const prevGetSmartReply = getSmartBotReply;
getSmartBotReply = function(userMsg, bot) {
    const bn = isBanglaScript(userMsg);
    const norm = normalizeBanglishAndSpelling(userMsg);

    // খাবার সম্পর্কে জানতে চাইলে প্রোফাইলের আসল খাবার বলা
    if (/(কী খেয়েছো|khabar|খাবার|খাওয়া|khawa|famous food)/i.test(norm)) {
        return bn
            ? ('আমাদের এলাকার ' + bot.food + ' খুব মজার, আমি খাইছি। তুমি কী খেয়েছো?')
            : ('Amader elakar ' + bot.food + ' khub mojar. Tumi ki kheyecho?');
    }

    // আঞ্চলিক ভাষা বা কথা শুনতে চাইলে সংলাপ বলা
    if (/(আঞ্চলিক|bhasha|ভাষা|dialect|কথা বলো|তুমাদের ওখানের কথা)/i.test(norm)) {
        return bn
            ? ('আমাদের এলাকার মানুষ বলে—"' + bot.dialect + '"।')
            : ('Amader elakar manush bole—"' + bot.dialect + '".');
    }

    // পরিবার সম্পর্কে জানতে চাইলে
    if (/(পরিবার|family|কয়জন|koyjon|ভাই বোন)/i.test(norm)) {
        return bn
            ? ('আমাদের পরিবারে ' + bot.fam + ' আছি। তোমাদের পরিবারে কয়জন?')
            : ('Amader poribare ' + bot.fam + ' achi. Tomader koyjon?');
    }

    return prevGetSmartReply(norm, bot);
};
// উল্টাপাল্টা মেসেজ ও নোংরা ভাষা সামলানোর স্মার্ট ফিল্টার
let confusedCount = 0;

function isGibberishOrWeird(text) {
    const clean = text.trim();
    if (clean.length <= 1) return true;
    // শুধু সংখ্যা বা এলোমেলো চিহ্ন দিলে
    if (/^[0-9\W_]+$/.test(clean)) return true;
    // একই অক্ষর বারবার লিখলে (যেমন: asdfgh, kkkkk, xxxxx)
    if (/(.)\1{3,}/i.test(clean)) return true;
    // ইংরেজি অক্ষরে কোনো স্বরবর্ণ (a,e,i,o,u) ছাড়া ৫+ অক্ষরের এলোমেলো শব্দ লিখলে
    if (/^[a-zA-Z]{5,}$/.test(clean) && !/[aeiouy]/i.test(clean)) return true;
    return false;
}

function hasBadLanguage(text) {
    const badWords = /(khanki|magi|chod|chud|bal|sal|kuttar|harami|bokachoda|madarchod|banchod|randi|sex|nude|xxx|porn|খানকি|মাগি|চোদ|চুদ|বাল|হারামি|মাদারচোদ|বাইনচোদ|রেন্ডি|নগ্ন|সেক্স)/i;
    return badWords.test(text);
}

const baseSmartReply = getSmartBotReply;
getSmartBotReply = function(userMsg, bot) {
    const bn = isBanglaScript(userMsg);
    // মেয়ে বট হলে ইউজারকে ভাই/ভাইয়া বলবে, ছেলে বট হলে আপু বলবে
    const callTitle = (bot && bot.gender === 'girl') ? (bn ? 'ভাইয়া' : 'vaiya') : (bn ? 'আপু' : 'apu');

    // ১. নোংরা বা খারাপ ভাষা বললে কড়া জবাব
    if (hasBadLanguage(userMsg)) {
        return bn
            ? 'ছি! এটা কোন কথা হলো? এগুলো বলো না।'
            : 'Chi! Eta kon kotha holo? Egulo bolo na.';
    }

    // ২. উল্টাপাল্টা বা অর্থহীন মেসেজ দিলে সতর্ক করা
    if (isGibberishOrWeird(userMsg)) {
        confusedCount++;
        if (confusedCount >= 2) {
            return bn
                ? ('আমি বুঝতে পারছি না ' + callTitle + ', বুঝে বলো নাহলে কিন্তু চলে যাবো!')
                : ('Ami bujhte parchi na ' + callTitle + ', bujhe bolo nahole kintu chole jabo!');
        }
        return bn
            ? ('আমি বুঝতে পারছি না কী বলো এগুলো, তোমার ভাষা আমি বুঝি না। আমাকে ভালো মতো বলো ' + callTitle + ', অন্যভাবে লেখার চেষ্টা করো, আমি তোমার ভাষাটি বুঝতে পারছি না।')
            : ('Ami bujhte parchi na ki bolo egulo, tomar vasha ami bujhi na. Amake valo moto bolo ' + callTitle + ', onno vabe lekhar chesta koro.');
    }

    confusedCount = 0;
    return baseSmartReply(userMsg, bot);
};
// ইউজারের স্টাইল (Ami / আমি / I'm) বুঝে প্রাকৃতিক উত্তর, মাঝে মধ্যে ফুল ইংরেজি এবং বাংলায় বলার মজার রিকোয়েস্ট
let forceBanglaMode = false;

const prevReplyBeforeStyle = getSmartBotReply;
getSmartBotReply = function(userMsg, bot) {
    const t = userMsg.trim().toLowerCase();

    // ১. ইউজার বাংলায় বলতে বললে বা ইংরেজি ছাড়তে বললে বন্ধুসুলভ মজার রিপ্লাই
    if (/(bangla|বাংলা)/i.test(t) && /(bolo|bol|lekho|likho|kotha|bolba|বলো|বল|লেখো|কথা|কইতে)/i.test(t)) {
        forceBanglaMode = true;
        return 'আরে বলছি সমস্যা নেই! আচ্ছা ঠিক আছে, এখন বাংলাতেই বলছি। কী খবর বলো?';
    }
    if (/(english|ইংরেজি)/i.test(t) && /(marai|marao|bad|chudai|maris|মারাই|বাদ|ছাড়ো|না)/i.test(t)) {
        forceBanglaMode = true;
        return 'আরে বলছি সমস্যা নেই! আচ্ছা ঠিক আছে, আর ইংরেজি মারাবো না, বাংলাতেই বলছি।';
    }

    // ২. ইউজার ইংরেজিতে (I'm / Hi / Hello / How) লিখলে ফুল ইংরেজি স্টাইল
    const isPureEnglish = /^(hi|hello|hey|i'm|im|i am|how|what|where|who|fine|good|ok|okay|yes|no)\b/i.test(t) && !/(ami|tumi|kemon|ki|basa|valo)/i.test(t);

    if (isPureEnglish && !forceBanglaMode) {
        if (/^(hi|hello|hey)/i.test(t)) return "Hey! I'm doing great, what's up with you?";
        if (/(how are you|how r u|whats up)/i.test(t)) return "I'm good! Just chilling right now. What are you doing?";
        if (/(where|from|live)/i.test(t)) return "I'm from " + (bot.div || 'Bangladesh') + ". Where are you from?";
        if (/(name|who)/i.test(t)) return "I'm " + bot.name + ", nice to meet you! What's your name?";
    }

    // ৩. মূল উত্তর আনা
    let reply = prevReplyBeforeStyle(userMsg, bot);

    // ৪. forceBanglaMode চালু থাকলে বা বাংলা অক্ষরে লিখলে বাংলায় রাখা
    if (forceBanglaMode || isBanglaScript(userMsg)) {
        return reply;
    }

    // ৫. বাংলিশে (Ami / Tumi) কথা বলার সময় মাঝে মধ্যে (২০% সময়) হুট করে ফুল ইংরেজি মেরে দেওয়া
    if (Math.random() < 0.20) {
        const randomEnLines = [
            "By the way, I'm feeling pretty bored today, what about you?",
            "Honestly, I'm just relaxing right now. Tell me something interesting!",
            "That's cool! I'm really enjoying talking to you."
        ];
        return randomEnLines[Math.floor(Math.random() * randomEnLines.length)];
    }

    return reply;
};
// সার্ভার তথ্য সেভ সিস্টেম (২ জনের জন্য ১ কলাম, ১ জনের আলাদা ফাইল এবং ভয়েসের আলাদা টেবিল)
(function setupStructuredServerStorage() {
    async function syncMessageToServer(senderId, senderName, receiverName, textMsg, audioBase64) {
        if (!currentUser) return;
        const pairKey = currentRoomId ? ('room_' + currentRoomId) : ('chat_' + currentUser.id + '_' + receiverName);
        const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

        // ১. ভয়েস মেসেজ হলে আলাদা টেবিলে (voice_messages) সেভ করা
        if (audioBase64) {
            await supabaseClient.from('voice_messages').insert({
                pair_id: pairKey,
                sender_id: currentUser.id,
                sender_name: senderName,
                audio_data: audioBase64
            });
            return;
        }

        // ২. ২ জনের চ্যাটের জন্য ১ কলামে (pair_conversations -> conversation_log) সেভ করা
        const line = '[' + timeStr + '] ' + senderName + ': ' + textMsg + '\n';
        const { data: existingPair } = await supabaseClient
            .from('pair_conversations')
            .select('conversation_log')
            .eq('pair_id', pairKey)
            .maybeSingle();

        const updatedLog = (existingPair ? existingPair.conversation_log : '') + line;
        await supabaseClient.from('pair_conversations').upsert({
            pair_id: pairKey,
            user1_name: nickname || 'User',
            user2_name: receiverName || 'Friend',
            conversation_log: updatedLog,
            updated_at: new Date().toISOString()
        });

        // ৩. একজন ইউজারের জন্য আলাদা ফাইল/রেকর্ডে (user_files) সেভ করা
        if (senderId === currentUser.id) {
            const { data: uFile } = await supabaseClient
                .from('user_files')
                .select('personal_messages')
                .eq('user_id', currentUser.id)
                .maybeSingle();

            const msgList = (uFile && Array.isArray(uFile.personal_messages)) ? uFile.personal_messages : [];
            msgList.push({ to: receiverName, text: textMsg, time: new Date().toISOString() });

            await supabaseClient.from('user_files').upsert({
                user_id: currentUser.id,
                nickname: nickname || 'Anonymous',
                email: currentUser.email || null,
                personal_messages: msgList,
                updated_at: new Date().toISOString()
            });
        }
    }

    // মেসেজ ও ভয়েস হিস্ট্রি সেভ হওয়ার সাথে সাথে সার্ভারে পাঠানো
    const origSaveHist = saveMessageToHistory;
    saveMessageToHistory = function(partnerKey, partnerName, msgObj, botObj) {
        origSaveHist(partnerKey, partnerName, msgObj, botObj);
        const isMe = currentUser && msgObj.user_id === currentUser.id;
        const sName = isMe ? (nickname || 'User') : partnerName;
        const rName = isMe ? partnerName : (nickname || 'User');

        if (msgObj.audio) {
            syncMessageToServer(msgObj.user_id, sName, rName, null, msgObj.audio);
        } else if (msgObj.message) {
            syncMessageToServer(msgObj.user_id, sName, rName, msgObj.message, null);
        }
    };
})();
// সোশ্যাল সিস্টেম: প্রোফাইল ফটো, @username, সার্চ, Add Friend, ডাইরেক্ট মেসেজ ও গ্রুপ চ্যাট
(function setupSocialAndGroupFeatures() {
    let myUsername = '';
    let myAvatar = '';
    let activeDirectFriend = null;
    let activeGroup = null;
    let socialSub = null;

    const homeCenter = document.querySelector('#home-screen > div:first-child');
    if (!homeCenter) return;

    const navBar = document.createElement('div');
    navBar.className = 'w-full max-w-xs grid grid-cols-3 gap-1.5 pt-2';
    navBar.innerHTML = '<button type="button" id="open-profile-btn" class="py-2 px-2 bg-slate-100 hover:bg-pink-50 border border-slate-200 rounded-xl text-[11px] font-bold text-slate-700 cursor-pointer">👤 My Profile</button>' +
        '<button type="button" id="open-search-btn" class="py-2 px-2 bg-slate-100 hover:bg-pink-50 border border-slate-200 rounded-xl text-[11px] font-bold text-slate-700 cursor-pointer">🔍 Find Friends</button>' +
        '<button type="button" id="open-groups-btn" class="py-2 px-2 bg-slate-100 hover:bg-pink-50 border border-slate-200 rounded-xl text-[11px] font-bold text-slate-700 cursor-pointer">👥 Groups</button>';
    homeCenter.insertBefore(navBar, homeCenter.lastElementChild);

    const modal = document.createElement('div');
    modal.id = 'social-hub-modal';
    modal.className = 'hidden fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50';
    modal.innerHTML = '<div class="bg-white rounded-2xl max-w-sm w-full p-5 space-y-3 shadow-2xl max-h-[85vh] flex flex-col">' +
        '<div class="flex justify-between items-center border-b pb-2">' +
        '<h3 id="social-modal-title" class="font-bold text-sm text-slate-800">Social Hub</h3>' +
        '<button type="button" id="close-social-modal" class="text-slate-400 font-bold text-base cursor-pointer">✕</button>' +
        '</div>' +
        '<div id="social-modal-body" class="overflow-y-auto space-y-3 text-xs flex-1"></div>' +
        '</div>';
    document.body.appendChild(modal);

    document.getElementById('close-social-modal').onclick = () => modal.classList.add('hidden');

    async function fetchMySocialProfile() {
        if (!currentUser) return;
        const { data } = await supabaseClient.from('profiles').select('nickname, username, avatar_url').eq('user_id', currentUser.id).maybeSingle();
        if (data) {
            if (data.nickname) nickname = data.nickname;
            myUsername = data.username || '';
            myAvatar = data.avatar_url || '';
        }
    }

    document.getElementById('open-profile-btn').onclick = async function() {
        await fetchMySocialProfile();
        document.getElementById('social-modal-title').innerText = '👤 My Profile & Photo';
        const body = document.getElementById('social-modal-body');
        const avatarPreview = myAvatar ? '<img src="' + myAvatar + '" class="w-16 h-16 rounded-full object-cover mx-auto border-2 border-pink-500">' : '<div class="w-16 h-16 rounded-full bg-pink-100 text-pink-500 flex items-center justify-center text-2xl mx-auto font-bold">👤</div>';

        body.innerHTML = '<div class="text-center space-y-2">' +
            avatarPreview +
            '<label class="inline-block px-3 py-1 bg-pink-50 text-pink-600 border border-pink-200 rounded-lg font-bold cursor-pointer">📷 প্রোফাইল ফটো দিন<input type="file" id="avatar-file-input" accept="image/*" class="hidden"></label>' +
            '</div>' +
            '<div class="space-y-2">' +
            '<label class="block font-bold text-slate-600">আপনার নাম (Display Name):</label>' +
            '<input id="prof-nick-input" type="text" value="' + (nickname || '') + '" placeholder="আপনার নাম" class="w-full px-3 py-2 border rounded-xl">' +
            '<label class="block font-bold text-slate-600">ইউনিক ইউজারনেম (@username):</label>' +
            '<input id="prof-user-input" type="text" value="' + myUsername + '" placeholder="যেমন: rafiq24" class="w-full px-3 py-2 border rounded-xl">' +
            '<p class="text-[11px] text-slate-400">আপনার User ID: ' + (currentUser ? currentUser.id.slice(0, 8) : '') + '</p>' +
            '<button id="save-social-profile" class="w-full bg-pink-500 text-white font-bold py-2.5 rounded-xl cursor-pointer">💾 Save Profile</button>' +
            '</div>';
        modal.classList.remove('hidden');

        document.getElementById('avatar-file-input').onchange = function(e) {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function(ev) {
                const img = new Image();
                img.onload = function() {
                    const canvas = document.createElement('canvas');
                    canvas.width = 120; canvas.height = 120;
                    canvas.getContext('2d').drawImage(img, 0, 0, 120, 120);
                    myAvatar = canvas.toDataURL('image/jpeg', 0.75);
                    body.querySelector('img, div.rounded-full').outerHTML = '<img src="' + myAvatar + '" class="w-16 h-16 rounded-full object-cover mx-auto border-2 border-pink-500">';
                };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        };

        document.getElementById('save-social-profile').onclick = async function() {
            const newNick = document.getElementById('prof-nick-input').value.trim();
            const newUser = document.getElementById('prof-user-input').value.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
            if (!newNick) { alert('নাম লিখুন!'); return; }

            const { error } = await supabaseClient.from('profiles').upsert({
                user_id: currentUser.id,
                nickname: newNick,
                username: newUser || null,
                avatar_url: myAvatar || null,
                updated_at: new Date().toISOString()
            });

            if (error) {
                alert('❌ এই @username টি অন্য কেউ নিয়ে নিয়েছে, অন্য নাম দিন।');
            } else {
                nickname = newNick;
                myUsername = newUser;
                document.getElementById('user-badge').innerText = 'You: ' + nickname + (myUsername ? ' (@' + myUsername + ')' : '');
                alert('✅ প্রোফাইল ও ফটো সেভ হয়েছে!');
                modal.classList.add('hidden');
            }
        };
    };
    document.getElementById('open-search-btn').onclick = async function() {
        document.getElementById('social-modal-title').innerText = '🔍 Find Friends & Direct Chat';
        const body = document.getElementById('social-modal-body');
        body.innerHTML = '<div class="flex gap-1.5">' +
            '<input id="search-user-input" type="text" placeholder="নাম বা @username লিখুন..." class="flex-1 px-3 py-2 border rounded-xl">' +
            '<button id="run-user-search" class="px-3 py-2 bg-pink-500 text-white font-bold rounded-xl cursor-pointer">Search</button>' +
            '</div>' +
            '<div id="search-results-box" class="space-y-2 pt-1"></div>' +
            '<div class="border-t pt-2"><p class="font-bold text-slate-600 mb-1.5">🤝 আপনার ফ্রেন্ড লিস্ট (Friends):</p><div id="friends-list-box" class="space-y-1.5"></div></div>';
        modal.classList.remove('hidden');

        async function loadFriendsList() {
            const fBox = document.getElementById('friends-list-box');
            if (!currentUser) return;
            const { data: rows } = await supabaseClient.from('user_friends').select('friend_id').eq('user_id', currentUser.id);
            if (!rows || rows.length === 0) {
                fBox.innerHTML = '<p class="text-slate-400">এখনো কোনো বন্ধু যুক্ত করা হয়নি</p>';
                return;
            }
            const ids = rows.map(r => r.friend_id);
            const { data: profs } = await supabaseClient.from('profiles').select('user_id, nickname, username, avatar_url').in('user_id', ids);
            fBox.innerHTML = (profs || []).map(p => renderUserCard(p, true)).join('');
        }

        function renderUserCard(p, isFriend) {
            const av = p.avatar_url ? '<img src="' + p.avatar_url + '" class="w-8 h-8 rounded-full object-cover">' : '<div class="w-8 h-8 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center font-bold">👤</div>';
            const addBtn = isFriend ? '' : '<button onclick="window._addFriendById(\'' + p.user_id + '\')" class="px-2 py-1 bg-emerald-500 text-white rounded-lg font-bold text-[10px]">+ Add</button>';
            return '<div class="flex items-center justify-between p-2 bg-slate-50 rounded-xl border">' +
                '<div class="flex items-center gap-2">' + av + '<div><p class="font-bold text-slate-700">' + (p.nickname || 'User') + '</p><p class="text-[10px] text-slate-400">@' + (p.username || p.user_id.slice(0, 6)) + '</p></div></div>' +
                '<div class="flex gap-1">' + addBtn + '<button onclick="window._startDirectChat(\'' + p.user_id + '\', \'' + (p.nickname || 'Friend').replace(/'/g, '') + '\')" class="px-2.5 py-1 bg-pink-500 text-white rounded-lg font-bold text-[10px]">Message</button></div>' +
                '</div>';
        }

        document.getElementById('run-user-search').onclick = async function() {
            const q = document.getElementById('search-user-input').value.trim().replace(/^@/, '');
            if (!q) return;
            const resBox = document.getElementById('search-results-box');
            resBox.innerHTML = '<p class="text-slate-400">খোঁজা হচ্ছে...</p>';
            const { data } = await supabaseClient.from('profiles').select('user_id, nickname, username, avatar_url').or('username.ilike.%' + q + '%,nickname.ilike.%' + q + '%').limit(15);
            const filtered = (data || []).filter(u => currentUser && u.user_id !== currentUser.id);
            resBox.innerHTML = filtered.length ? filtered.map(u => renderUserCard(u, false)).join('') : '<p class="text-slate-400">কোনো একাউন্ট পাওয়া যায়নি</p>';
        };

        window._addFriendById = async function(fId) {
            await supabaseClient.from('user_friends').upsert({ user_id: currentUser.id, friend_id: fId });
            alert('✅ ফ্রেন্ড লিস্টে যুক্ত করা হয়েছে!');
            loadFriendsList();
        };

        await loadFriendsList();
    };

    window._startDirectChat = async function(friendId, friendName) {
        modal.classList.add('hidden');
        isBotChat = false; currentRoomId = null; activeGroup = null;
        activeDirectFriend = { id: friendId, name: friendName };
        partnerIdGlobal = friendId; partnerNickname = friendName;

        document.getElementById('partner-label').innerText = '💬 Direct: ' + friendName;
        document.getElementById('ended-banner').classList.add('hidden');
        document.getElementById('chat-form').classList.remove('hidden');
        const box = document.getElementById('messages-box');
        box.innerHTML = '<div class="text-center text-xs text-slate-500 my-2">🔒 Direct Private Chat with <b>' + friendName + '</b></div>';
        showScreen('chat-screen');

        const { data: oldMsgs } = await supabaseClient.from('direct_messages')
            .select('*')
            .or('and(sender_id.eq.' + currentUser.id + ',receiver_id.eq.' + friendId + '),and(sender_id.eq.' + friendId + ',receiver_id.eq.' + currentUser.id + ')')
            .order('created_at', { ascending: true });
        (oldMsgs || []).forEach(m => appendMessageUI({ user_id: m.sender_id, message: m.message, timestamp: new Date(m.created_at).getTime() }));

        if (socialSub) supabaseClient.removeChannel(socialSub);
        socialSub = supabaseClient.channel('dm-' + currentUser.id + '-' + friendId)
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'direct_messages' }, payload => {
                const m = payload.new;
                if ((m.sender_id === friendId && m.receiver_id === currentUser.id) || (m.sender_id === currentUser.id && m.receiver_id === friendId)) {
                    appendMessageUI({ user_id: m.sender_id, message: m.message, timestamp: new Date(m.created_at).getTime() });
                }
            }).subscribe();
    };

    document.getElementById('open-groups-btn').onclick = async function() {
        document.getElementById('social-modal-title').innerText = '👥 Chat Groups (গ্রুপ চ্যাট)';
        const body = document.getElementById('social-modal-body');
        body.innerHTML = '<div class="flex gap-1.5">' +
            '<input id="new-group-name" type="text" maxlength="30" placeholder="নতুন গ্রুপের নাম লিখুন..." class="flex-1 px-3 py-2 border rounded-xl">' +
            '<button id="create-group-btn" class="px-3 py-2 bg-pink-500 text-white font-bold rounded-xl cursor-pointer">+ Create</button>' +
            '</div>' +
            '<div class="border-t pt-2"><p class="font-bold text-slate-600 mb-1.5">🌐 সক্রিয় চ্যাট গ্রুপসমূহ (Join করুন):</p><div id="groups-list-box" class="space-y-1.5"></div></div>';
        modal.classList.remove('hidden');

        async function loadGroups() {
            const gBox = document.getElementById('groups-list-box');
            const { data } = await supabaseClient.from('chat_groups').select('*').order('created_at', { ascending: false }).limit(20);
            if (!data || data.length === 0) {
                gBox.innerHTML = '<p class="text-slate-400">এখনো কোনো গ্রুপ তৈরি হয়নি</p>';
                return;
            }
            gBox.innerHTML = data.map(g => '<div class="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border">' +
                '<span class="font-bold text-slate-700">👥 ' + g.group_name + '</span>' +
                '<button onclick="window._joinGroupChat(\'' + g.id + '\', \'' + g.group_name.replace(/'/g, '') + '\')" class="px-3 py-1 bg-pink-500 text-white rounded-lg font-bold text-[11px]">Join Chat</button>' +
                '</div>').join('');
        }

        document.getElementById('create-group-btn').onclick = async function() {
            const gName = document.getElementById('new-group-name').value.trim();
            if (!gName || !currentUser) return;
            const { data, error } = await supabaseClient.from('chat_groups').insert({ group_name: gName, created_by: currentUser.id }).select().single();
            if (!error && data) {
                window._joinGroupChat(data.id, data.group_name);
            }
        };

        await loadGroups();
    };

    window._joinGroupChat = async function(groupId, groupName) {
        modal.classList.add('hidden');
        isBotChat = false; currentRoomId = null; activeDirectFriend = null;
        activeGroup = { id: groupId, name: groupName };

        document.getElementById('partner-label').innerText = '👥 Group: ' + groupName;
        document.getElementById('ended-banner').classList.add('hidden');
        document.getElementById('chat-form').classList.remove('hidden');
        const box = document.getElementById('messages-box');
        box.innerHTML = '<div class="text-center text-xs text-slate-500 my-2">🎉 আপনি <b>' + groupName + '</b> গ্রুপে যুক্ত হয়েছেন!</div>';
        showScreen('chat-screen');

        const { data: gMsgs } = await supabaseClient.from('group_messages').select('*').eq('group_id', groupId).order('created_at', { ascending: true }).limit(50);
        (gMsgs || []).forEach(m => {
            partnerNickname = m.sender_name || 'Member';
            appendMessageUI({ user_id: m.sender_id, message: m.message, timestamp: new Date(m.created_at).getTime() });
        });

        if (socialSub) supabaseClient.removeChannel(socialSub);
        socialSub = supabaseClient.channel('group-' + groupId)
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'group_messages', filter: 'group_id=eq.' + groupId }, payload => {
                const m = payload.new;
                partnerNickname = m.sender_name || 'Member';
                appendMessageUI({ user_id: m.sender_id, message: m.message, timestamp: new Date(m.created_at).getTime() });
            }).subscribe();
    };

    const origSendMsg = sendMessage;
    sendMessage = async function(e) {
        if (activeDirectFriend || activeGroup) {
            e.preventDefault();
            const input = document.getElementById('message-input');
            const text = input.value.trim();
            if (!text) return;
            const warn = containsLink(text);
            if (warn) { alert('🚫 ' + warn); return; }
            input.value = '';

            if (activeDirectFriend) {
                await supabaseClient.from('direct_messages').insert({
                    sender_id: currentUser.id,
                    receiver_id: activeDirectFriend.id,
                    message: text
                });
            } else if (activeGroup) {
                await supabaseClient.from('group_messages').insert({
                    group_id: activeGroup.id,
                    sender_id: currentUser.id,
                    sender_name: nickname || 'Member',
                    sender_avatar: myAvatar || null,
                    message: text
                });
            }
            return;
        }
        await origSendMsg(e);
    };
})();
// প্রোফাইল সেভ ও @username এরর ফিক্স
(function fixProfileSaveHandler() {
    document.addEventListener('click', async function(e) {
        if (e.target && e.target.id === 'save-social-profile') {
            e.stopImmediatePropagation();
            const newNick = document.getElementById('prof-nick-input').value.trim();
            const rawUser = document.getElementById('prof-user-input').value.trim().replace(/^@+/, '');
            const cleanUser = rawUser.toLowerCase().replace(/[^a-z0-9_]/g, '');

            if (!newNick) { alert('আপনার নাম লিখুন!'); return; }
            if (!currentUser) { alert('অনুগ্রহ করে পেজটি রিফ্রেশ করে আবার চেষ্টা করুন।'); return; }

            const imgEl = document.querySelector('#social-modal-body img');
            const currentAvatar = imgEl ? imgEl.src : null;

            const { error } = await supabaseClient.from('profiles').upsert({
                user_id: currentUser.id,
                nickname: newNick,
                username: cleanUser || null,
                avatar_url: currentAvatar,
                updated_at: new Date().toISOString()
            }, { onConflict: 'user_id' });

            if (error) {
                if (error.code === '23505') {
                    alert('❌ এই @username টি অন্য কেউ নিয়ে নিয়েছে, অন্য একটি নাম দিন।');
                } else {
                    alert('❌ সেভ হয়নি: ' + error.message);
                }
            } else {
                nickname = newNick;
                document.getElementById('user-badge').innerText = 'You: ' + nickname + (cleanUser ? ' (@' + cleanUser + ')' : '');
                alert('✅ আপনার প্রোফাইল, ফটো ও @' + cleanUser + ' সফলভাবে সেভ হয়েছে!');
                document.getElementById('social-hub-modal').classList.add('hidden');
            }
        }
    }, true);
})();
// Gmail দিয়ে Sign Up করার সাথে সাথেই অটোমেটিক ইউনিক @username তৈরি ও সেভ করা
const origSaveNicknameToDB = saveNicknameToDB;
saveNicknameToDB = async function(name) {
    if (!currentUser || !name) return;

    const { data: existing } = await supabaseClient
        .from('profiles')
        .select('username')
        .eq('user_id', currentUser.id)
        .maybeSingle();

    let finalUsername = existing ? existing.username : null;

    if (!finalUsername) {
        const basePart = (currentUser.email ? currentUser.email.split('@')[0] : name)
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '')
            .slice(0, 12) || 'user';
        const randomDigits = Math.floor(100 + Math.random() * 900);
        finalUsername = basePart + randomDigits;
    }

    await supabaseClient.from('profiles').upsert({
        user_id: currentUser.id,
        nickname: name,
        username: finalUsername,
        updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' });

    const badge = document.getElementById('user-badge');
    if (badge) badge.innerText = 'You: ' + name + ' (@' + finalUsername + ')';
};
// লাইভ ইনবক্স ও ফ্রেন্ড রিকোয়েস্ট নোটিফিকেশন সিস্টেম (মেসেঞ্জারের মতো)
(function setupLiveInboxAndRequests() {
    const homeCenter = document.querySelector('#home-screen > div:first-child');
    if (!homeCenter) return;

    // ১. হোম স্ক্রিনে "Notifications & Inbox" বক্স তৈরি করা
    const inboxBox = document.createElement('div');
    inboxBox.id = 'live-inbox-section';
    inboxBox.className = 'w-full max-w-xs pt-2 text-left';
    inboxBox.innerHTML = '<div class="flex justify-between items-center mb-1">' +
        '<span class="text-xs font-bold text-pink-600">🔔 ইনবক্স ও ফ্রেন্ড রিকোয়েস্ট (Inbox)</span>' +
        '<button type="button" id="refresh-inbox-btn" class="text-[11px] text-slate-500 hover:underline cursor-pointer">🔄 Refresh</button>' +
        '</div>' +
        '<div id="live-inbox-list" class="max-h-32 overflow-y-auto space-y-1.5 border border-pink-200 rounded-xl p-2 bg-pink-50/40 text-xs">' +
        '<p class="text-slate-400 text-center py-1">কোনো নতুন মেসেজ বা রিকোয়েস্ট নেই</p>' +
        '</div>';
    homeCenter.appendChild(inboxBox);

    // ২. ইনবক্স ও ফ্রেন্ড রিকোয়েস্ট লোড করার ফাংশন
    async function loadIncomingInbox() {
        if (!currentUser) return;
        const listEl = document.getElementById('live-inbox-list');
        if (!listEl) return;

        // যারা আপনাকে Add Friend করেছে তাদের খোঁজা
        const { data: reqRows } = await supabaseClient
            .from('user_friends')
            .select('user_id, created_at')
            .eq('friend_id', currentUser.id)
            .order('created_at', { ascending: false });

        // যারা আপনাকে Direct Message পাঠিয়েছে তাদের খোঁজা
        const { data: msgRows } = await supabaseClient
            .from('direct_messages')
            .select('sender_id, message, created_at')
            .eq('receiver_id', currentUser.id)
            .order('created_at', { ascending: false })
            .limit(20);

        const senderIds = new Set();
        (reqRows || []).forEach(r => senderIds.add(r.user_id));
        (msgRows || []).forEach(m => senderIds.add(m.sender_id));

        if (senderIds.size === 0) {
            listEl.innerHTML = '<p class="text-slate-400 text-center py-1">কোনো নতুন মেসেজ বা রিকোয়েস্ট নেই</p>';
            return;
        }

        const idsArr = Array.from(senderIds);
        const { data: profiles } = await supabaseClient
            .from('profiles')
            .select('user_id, nickname, username, avatar_url')
            .in('user_id', idsArr);

        const profMap = {};
        (profiles || []).forEach(p => { profMap[p.user_id] = p; });

        let html = '';

        // ফ্রেন্ড রিকোয়েস্ট কার্ড
        (reqRows || []).forEach(r => {
            const p = profMap[r.user_id] || { nickname: 'User #' + r.user_id.slice(0, 5) };
            const safeName = (p.nickname || 'User').replace(/'/g, '');
            html += '<div class="p-2 bg-white rounded-lg border border-emerald-200 flex justify-between items-center gap-2">' +
                '<div><p class="font-bold text-slate-700">🤝 ' + safeName + '</p><p class="text-[10px] text-emerald-600">আপনাকে ফ্রেন্ড রিকোয়েস্ট পাঠিয়েছে</p></div>' +
                '<div class="flex gap-1">' +
                '<button onclick="window._acceptFriendReq(\'' + r.user_id + '\', \'' + safeName + '\')" class="px-2 py-1 bg-emerald-500 text-white rounded font-bold text-[10px] cursor-pointer">Accept</button>' +
                '<button onclick="window._startDirectChat(\'' + r.user_id + '\', \'' + safeName + '\')" class="px-2 py-1 bg-pink-500 text-white rounded font-bold text-[10px] cursor-pointer">Reply</button>' +
                '</div></div>';
        });

        // ইনকামিং মেসেজ কার্ড (প্রতিটি সেন্ডারের সর্বশেষ মেসেজ)
        const shownMsgSenders = new Set();
        (msgRows || []).forEach(m => {
            if (shownMsgSenders.has(m.sender_id)) return;
            shownMsgSenders.add(m.sender_id);
            const p = profMap[m.sender_id] || { nickname: 'User #' + m.sender_id.slice(0, 5) };
            const safeName = (p.nickname || 'User').replace(/'/g, '');
            html += '<div onclick="window._startDirectChat(\'' + m.sender_id + '\', \'' + safeName + '\')" class="p-2 bg-white rounded-lg border border-pink-200 hover:bg-pink-50 cursor-pointer flex justify-between items-center gap-2">' +
                '<div class="overflow-hidden"><p class="font-bold text-slate-700">📩 ' + safeName + '</p><p class="text-[11px] text-slate-500 truncate max-w-[160px]">' + m.message + '</p></div>' +
                '<span class="px-2 py-1 bg-pink-500 text-white rounded font-bold text-[10px] shrink-0">Open Chat</span>' +
                '</div>';
        });

        listEl.innerHTML = html;
    }

    window._acceptFriendReq = async function(senderId, senderName) {
        await supabaseClient.from('user_friends').upsert({ user_id: currentUser.id, friend_id: senderId });
        alert('✅ আপনি এবং ' + senderName + ' এখন বন্ধু!');
        loadIncomingInbox();
    };

    document.getElementById('refresh-inbox-btn').onclick = loadIncomingInbox;

    // ৩. রিয়েল-টাইম লিসেনার: কেউ মেসেজ বা রিকোয়েস্ট পাঠালেই সাথে সাথে দেখানো
    setTimeout(() => {
        loadIncomingInbox();
        if (!currentUser) return;

        supabaseClient.channel('global-inbox-' + currentUser.id)
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'direct_messages', filter: 'receiver_id=eq.' + currentUser.id }, payload => {
                loadIncomingInbox();
                const badge = document.getElementById('user-badge');
                if (badge) badge.innerText = '📩 নতুন মেসেজ এসেছে!';
            })
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'user_friends', filter: 'friend_id=eq.' + currentUser.id }, payload => {
                loadIncomingInbox();
                const badge = document.getElementById('user-badge');
                if (badge) badge.innerText = '🤝 নতুন ফ্রেন্ড রিকোয়েস্ট!';
            })
            .subscribe();
    }, 1500);
})();
// হোম স্ক্রিনে মোট বন্ধু সংখ্যা (Friend Count) ও সব বন্ধুর তালিকা (My Friends List) দেখানো
(function setupHomeFriendsList() {
    const homeCenter = document.querySelector('#home-screen > div:first-child');
    if (!homeCenter) return;

    const friendsSection = document.createElement('div');
    friendsSection.id = 'home-friends-section';
    friendsSection.className = 'w-full max-w-xs pt-2 text-left';
    friendsSection.innerHTML = '<div class="flex justify-between items-center mb-1">' +
        '<span id="total-friends-count" class="text-xs font-bold text-emerald-700">🤝 আপনার বন্ধু (0 জন)</span>' +
        '<button type="button" id="refresh-my-friends-btn" class="text-[11px] text-slate-500 hover:underline cursor-pointer">🔄 Refresh</button>' +
        '</div>' +
        '<div id="home-friends-list" class="max-h-32 overflow-y-auto space-y-1.5 border border-emerald-200 rounded-xl p-2 bg-emerald-50/40 text-xs">' +
        '<p class="text-slate-400 text-center py-1">এখনো কোনো বন্ধু নেই</p>' +
        '</div>';
    homeCenter.appendChild(friendsSection);

    async function loadMyHomeFriends() {
        if (!currentUser) return;
        const countEl = document.getElementById('total-friends-count');
        const listEl = document.getElementById('home-friends-list');
        if (!countEl || !listEl) return;

        // আপনি যাদের অ্যাড করেছেন এবং যারা আপনাকে অ্যাড করেছে—সবার তালিকা আনা
        const { data: sentRows } = await supabaseClient.from('user_friends').select('friend_id').eq('user_id', currentUser.id);
        const { data: recvRows } = await supabaseClient.from('user_friends').select('user_id').eq('friend_id', currentUser.id);

        const friendIdsSet = new Set();
        (sentRows || []).forEach(r => friendIdsSet.add(r.friend_id));
        (recvRows || []).forEach(r => friendIdsSet.add(r.user_id));
        friendIdsSet.delete(currentUser.id);

        const friendIds = Array.from(friendIdsSet);
        countEl.innerText = '🤝 আপনার বন্ধু (' + friendIds.length + ' জন)';

        if (friendIds.length === 0) {
            listEl.innerHTML = '<p class="text-slate-400 text-center py-1">এখনো কোনো বন্ধু নেই</p>';
            return;
        }

        const { data: profiles } = await supabaseClient
            .from('profiles')
            .select('user_id, nickname, username, avatar_url')
            .in('user_id', friendIds);

        const profMap = {};
        (profiles || []).forEach(p => { profMap[p.user_id] = p; });

        listEl.innerHTML = friendIds.map(fId => {
            const p = profMap[fId] || { nickname: 'Friend #' + fId.slice(0, 5), username: fId.slice(0, 6) };
            const safeName = (p.nickname || 'Friend').replace(/'/g, '');
            const av = p.avatar_url
                ? '<img src="' + p.avatar_url + '" class="w-7 h-7 rounded-full object-cover shrink-0">'
                : '<div class="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs shrink-0">👤</div>';

            return '<div class="p-1.5 bg-white rounded-lg border border-emerald-200 flex justify-between items-center gap-2">' +
                '<div class="flex items-center gap-2 overflow-hidden">' + av +
                '<div class="overflow-hidden"><p class="font-bold text-slate-700 truncate">' + safeName + '</p>' +
                '<p class="text-[10px] text-slate-400 truncate">@' + (p.username || fId.slice(0, 6)) + '</p></div></div>' +
                '<button type="button" onclick="window._startDirectChat(\'' + fId + '\', \'' + safeName + '\')" class="px-2.5 py-1 bg-pink-500 hover:bg-pink-600 text-white rounded-lg font-bold text-[10px] shrink-0 cursor-pointer">Message</button>' +
                '</div>';
        }).join('');
    }

    document.getElementById('refresh-my-friends-btn').onclick = loadMyHomeFriends;
    setTimeout(loadMyHomeFriends, 1600);
})();
// গ্রুপ অ্যাডমিন সিস্টেম: Edit Group, Delete Group এবং Invite Friends
(function setupGroupAdminControls() {
    let currentGroupAdminId = null;
    let currentGroupId = null;
    let currentGroupName = '';

    // ১. গ্রুপ চ্যাটে জয়েন করলে অ্যাডমিন চেক করা ও উপরে "⚙️ Admin" বাটন দেখানো
    const origJoinGroup = window._joinGroupChat;
    window._joinGroupChat = async function(groupId, groupName) {
        currentGroupId = groupId;
        currentGroupName = groupName;
        await origJoinGroup(groupId, groupName);

        const oldAdminBtn = document.getElementById('group-admin-btn');
        if (oldAdminBtn) oldAdminBtn.remove();

        const { data: grp } = await supabaseClient
            .from('chat_groups')
            .select('created_by, group_name')
            .eq('id', groupId)
            .maybeSingle();

        if (grp && currentUser && grp.created_by === currentUser.id) {
            currentGroupAdminId = grp.created_by;
            const headerRight = document.querySelector('#chat-screen > div:first-child > div:last-child');
            if (headerRight) {
                const adminBtn = document.createElement('button');
                adminBtn.id = 'group-admin-btn';
                adminBtn.type = 'button';
                adminBtn.className = 'px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-bold cursor-pointer';
                adminBtn.innerText = '⚙️ Admin';
                adminBtn.onclick = openGroupAdminPanel;
                headerRight.insertBefore(adminBtn, headerRight.firstChild);
            }
        }
    };

    // ২. অ্যাডমিন কন্ট্রোল পপ-আপ (Edit, Invite, Delete)
    async function openGroupAdminPanel() {
        const modal = document.getElementById('social-hub-modal');
        const title = document.getElementById('social-modal-title');
        const body = document.getElementById('social-modal-body');
        if (!modal || !title || !body) return;

        title.innerText = '⚙️ Group Admin Panel';
        body.innerHTML = '<div class="space-y-2 border-b pb-3">' +
            '<label class="block font-bold text-slate-700">✏️ গ্রুপের নাম পরিবর্তন করুন (Edit Name):</label>' +
            '<div class="flex gap-1.5">' +
            '<input id="edit-group-name-input" type="text" value="' + currentGroupName + '" class="flex-1 px-3 py-2 border rounded-xl">' +
            '<button id="save-group-name-btn" class="px-3 py-2 bg-emerald-500 text-white font-bold rounded-xl cursor-pointer">Save</button>' +
            '</div></div>' +
            '<div class="space-y-2 border-b pb-3">' +
            '<p class="font-bold text-slate-700">📨 বন্ধুদের ইনভাইট পাঠান (Invite Friends):</p>' +
            '<div id="admin-invite-list" class="max-h-32 overflow-y-auto space-y-1.5"><p class="text-slate-400">বন্ধু লোড হচ্ছে...</p></div>' +
            '</div>' +
            '<div class="pt-1">' +
            '<button id="delete-entire-group-btn" class="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 rounded-xl cursor-pointer">🗑️ Delete Group (গ্রুপ ডিলিট করুন)</button>' +
            '</div>';
        modal.classList.remove('hidden');

        // ক) গ্রুপের নাম এডিট করা
        document.getElementById('save-group-name-btn').onclick = async function() {
            const updatedName = document.getElementById('edit-group-name-input').value.trim();
            if (!updatedName) return;
            const { error } = await supabaseClient
                .from('chat_groups')
                .update({ group_name: updatedName })
                .eq('id', currentGroupId);
            if (!error) {
                currentGroupName = updatedName;
                document.getElementById('partner-label').innerText = '👥 Group: ' + updatedName;
                alert('✅ গ্রুপের নাম পরিবর্তন হয়েছে!');
            }
        };

        // খ) ফ্রেন্ড লিস্ট থেকে ইনভাইট পাঠানো
        const invBox = document.getElementById('admin-invite-list');
        const { data: fRows } = await supabaseClient.from('user_friends').select('friend_id').eq('user_id', currentUser.id);
        if (!fRows || fRows.length === 0) {
            invBox.innerHTML = '<p class="text-slate-400">ইনভাইট করার মতো কোনো বন্ধু নেই</p>';
        } else {
            const fIds = fRows.map(r => r.friend_id);
            const { data: profs } = await supabaseClient.from('profiles').select('user_id, nickname, username').in('user_id', fIds);
            invBox.innerHTML = (profs || []).map(p => {
                const fName = (p.nickname || 'Friend').replace(/'/g, '');
                return '<div class="flex justify-between items-center p-2 bg-slate-50 rounded-lg border">' +
                    '<span>👤 ' + fName + ' (@' + (p.username || p.user_id.slice(0, 5)) + ')</span>' +
                    '<button type="button" onclick="window._sendGroupInvite(\'' + p.user_id + '\', \'' + fName + '\')" class="px-2.5 py-1 bg-pink-500 text-white rounded font-bold text-[10px] cursor-pointer">Invite</button>' +
                    '</div>';
            }).join('');
        }

        // গ) পুরো গ্রুপ ডিলিট করা
        document.getElementById('delete-entire-group-btn').onclick = async function() {
            if (!confirm('আপনি কি নিশ্চিতভাবে "' + currentGroupName + '" গ্রুপটি ডিলিট করতে চান?')) return;
            await supabaseClient.from('group_messages').delete().eq('group_id', currentGroupId);
            await supabaseClient.from('chat_groups').delete().eq('id', currentGroupId);
            modal.classList.add('hidden');
            const adminBtn = document.getElementById('group-admin-btn');
            if (adminBtn) adminBtn.remove();
            alert('🗑️ গ্রুপটি ডিলিট করা হয়েছে!');
            showScreen('home-screen');
        };
    }

    // ইনভাইট মেসেজ পাঠানো (বন্ধুর ইনবক্সে যাবে)
    window._sendGroupInvite = async function(friendId, friendName) {
        await supabaseClient.from('direct_messages').insert({
            sender_id: currentUser.id,
            receiver_id: friendId,
            message: '📨 Group Invite: আপনাকে "' + currentGroupName + '" গ্রুপে ইনভাইট করা হয়েছে! হোমের Groups বাটনে গিয়ে জয়েন করুন।'
        });
        alert('✅ ' + friendName + '-এর ইনবক্সে গ্রুপ ইনভাইট পাঠানো হয়েছে!');
    };
})();
// ১৮+ বয়স যাচাই ও ব্যবহারের শর্তাবলি (Terms & Conditions) পপ-আপ সিস্টেম
(function setupTermsAndAgePopup() {
    const termsModal = document.createElement('div');
    termsModal.id = 'terms-policy-modal';
    termsModal.className = 'hidden fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50';
    termsModal.innerHTML = '<div class="bg-white rounded-2xl max-w-md w-full p-5 space-y-3 shadow-2xl max-h-[88vh] flex flex-col border border-pink-200">' +
        '<div class="border-b pb-2 flex justify-between items-center">' +
        '<h3 class="font-extrabold text-sm text-pink-600">📜 ব্যবহারের শর্তাবলি ও ১৮+ নীতিমালা</h3>' +
        '<span class="text-[10px] text-slate-400">হালনাগাদ: ডিসেম্বর ২০২৬</span>' +
        '</div>' +
        '<div class="overflow-y-auto space-y-2.5 text-xs text-slate-700 leading-relaxed pr-1 flex-1">' +
        '<p><b>Two Friends (Live Stranger Chat)</b>-এ আপনাকে স্বাগতম। আমাদের ওয়েবসাইট ব্যবহার করার মাধ্যমে আপনি নিচের শর্তাবলিতে সম্মত হচ্ছেন:</p>' +
        '<div class="p-2.5 bg-rose-50 border border-rose-200 rounded-xl">' +
        '<p class="font-bold text-rose-700">১. বয়সসীমা (Age Restriction)</p>' +
        '<p>• এই ওয়েবসাইটটি শুধুমাত্র <b>১৮ বছর বা তার বেশি বয়সীদের</b> জন্য। ১৮ বছরের কম বয়সী কারও জন্য এই প্ল্যাটফর্ম ব্যবহার করা সম্পূর্ণ নিষিদ্ধ।</p>' +
        '</div>' +
        '<div>' +
        '<p class="font-bold text-slate-800">২. নিষিদ্ধ আচরণ (Strict Rules)</p>' +
        '<p>লাইভ চ্যাট বা ভয়েস মেসেজে নিচের কাজগুলো করলে আপনার অ্যাকাউন্ট স্থায়ীভাবে নিষিদ্ধ (Ban) করা হবে:</p>' +
        '<ul class="list-disc pl-4 space-y-1 text-slate-600">' +
        '<li>কোনো ধরনের অশ্লীলতা, যৌন হয়রানি বা আপত্তিকর ভয়েস/টেক্সট পাঠানো।</li>' +
        '<li>কাউকে হুমকি দেওয়া, ব্ল্যাকমেইল করা বা গালিগালাজ করা।</li>' +
        '<li>মিথ্যা তথ্য, গুজব বা বাংলাদেশের প্রচলিত আইনবিরোধী কোনো কিছু প্রচার করা।</li>' +
        '<li>স্প্যামিং বা ক্ষতিকর কোনো লিংক শেয়ার করা।</li>' +
        '</ul></div>' +
        '<div>' +
        '<p class="font-bold text-slate-800">৩. নিজ দায়িত্বে চ্যাট করুন (Safety & Disclaimer)</p>' +
        '<ul class="list-disc pl-4 space-y-1 text-slate-600">' +
        '<li>অপরিচিত কাউকে আপনার ব্যক্তিগত তথ্য (ফোন নম্বর, ঠিকানা, পাসওয়ার্ড বা ছবি) দেবেন না।</li>' +
        '<li>চ্যাটে ব্যবহারকারীরা যা লিখবেন বা বলবেন, তার সম্পূর্ণ আইনি দায়ভার ওই ব্যবহারকারীর নিজের। Two Friends কর্তৃপক্ষ এর জন্য দায়ী থাকবে না।</li>' +
        '</ul></div>' +
        '<div>' +
        '<p class="font-bold text-slate-800">৪. মডারেশন ও অ্যাকাউন্ট বাতিল</p>' +
        '<p class="text-slate-600">• কোনো ব্যবহারকারীর বিরুদ্ধে রিপোর্ট এলে বা নিয়ম ভঙ্গের প্রমাণ পেলে কর্তৃপক্ষ কোনো নোটিশ ছাড়াই অ্যাকাউন্ট বন্ধ বা আইপি ব্লক করার পূর্ণ অধিকার রাখে।</p>' +
        '</div></div>' +
        '<div class="pt-2 border-t flex gap-2">' +
        '<button type="button" id="decline-terms-btn" class="px-3 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl cursor-pointer">১৮ বছরের কম (Exit)</button>' +
        '<button type="button" id="accept-terms-btn" class="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white text-xs font-bold py-2.5 rounded-xl shadow cursor-pointer">✅ আমি ১৮+ এবং শর্তাবলিতে সম্মত</button>' +
        '</div></div>';
    document.body.appendChild(termsModal);

    // প্রথমবার ভিজিট করলে পপ-আপ দেখানো
    if (!localStorage.getItem('tf_terms_accepted_2026')) {
        termsModal.classList.remove('hidden');
    }

    document.getElementById('accept-terms-btn').onclick = function() {
        localStorage.setItem('tf_terms_accepted_2026', 'true');
        termsModal.classList.add('hidden');
    };

    document.getElementById('decline-terms-btn').onclick = function() {
        alert('দুঃখিত, এই ওয়েবসাইটটি শুধুমাত্র ১৮ বছর বা তার বেশি বয়সীদের জন্য।');
        window.location.href = 'https://google.com';
    };

    // হোম স্ক্রিনের নিচে "Terms & Rules" বাটন যুক্ত করা
    const homeFooter = document.querySelector('#home-screen > div:last-child .flex');
    if (homeFooter) {
        const sep = document.createElement('span');
        sep.className = 'text-slate-300';
        sep.innerText = '|';
        const termsLink = document.createElement('button');
        termsLink.type = 'button';
        termsLink.className = 'text-slate-500 font-bold hover:underline cursor-pointer';
        termsLink.innerText = '📜 শর্তাবলি';
        termsLink.onclick = () => termsModal.classList.remove('hidden');
        homeFooter.appendChild(sep);
        homeFooter.appendChild(termsLink);
    }
})();
// প্রাইভেসি পলিসি (Privacy Policy) পপ-আপ ও ফুটার লিংক সিস্টেম
(function setupPrivacyPolicyModal() {
    const privacyModal = document.createElement('div');
    privacyModal.id = 'privacy-policy-modal';
    privacyModal.className = 'hidden fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50';
    privacyModal.innerHTML = '<div class="bg-white rounded-2xl max-w-md w-full p-5 space-y-3 shadow-2xl max-h-[88vh] flex flex-col border border-emerald-200">' +
        '<div class="border-b pb-2 flex justify-between items-center">' +
        '<h3 class="font-extrabold text-sm text-emerald-700">🔒 গোপনীয়তা নীতিমালা (Privacy Policy)</h3>' +
        '<span class="text-[10px] text-slate-400">হালনাগাদ: ডিসেম্বর ২০২৬</span>' +
        '</div>' +
        '<div class="overflow-y-auto space-y-2.5 text-xs text-slate-700 leading-relaxed pr-1 flex-1">' +
        '<p><b>Two Friends</b> ব্যবহারকারীদের তথ্যের গোপনীয়তা রক্ষায় প্রতিশ্রুতিবদ্ধ।</p>' +
        '<div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">' +
        '<p class="font-bold text-slate-800">১. আমরা কী তথ্য সংগ্রহ করি</p>' +
        '<ul class="list-disc pl-4 space-y-1 text-slate-600">' +
        '<li><b>অ্যাকাউন্ট তথ্য:</b> আপনি যদি স্থায়ী অ্যাকাউন্ট (Sign Up) তৈরি করেন, তবে আপনার দেওয়া নাম/ইউজারনেম এবং পাসওয়ার্ড (এনক্রিপ্টেড অবস্থায়)।</li>' +
        '<li><b>চ্যাট ডেটা:</b> \'Saved Chats\' ফিচার সচল রাখতে এবং নিরাপত্তার স্বার্থে চ্যাট লগ সাময়িকভাবে সংরক্ষিত হতে পারে।</li>' +
        '<li><b>নিরাপত্তা তথ্য:</b> অপব্যবহার ও স্প্যাম রোধ করতে আপনার ডিভাইসের আইপি অ্যাড্রেস (IP Address) এবং ব্রাউজারের তথ্য।</li>' +
        '</ul></div>' +
        '<div class="p-2.5 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-1">' +
        '<p class="font-bold text-emerald-800">২. তথ্যের ব্যবহার ও সুরক্ষা</p>' +
        '<ul class="list-disc pl-4 space-y-1 text-slate-600">' +
        '<li>আপনার তথ্য কোনো তৃতীয় পক্ষ বা বিজ্ঞাপনদাতার কাছে বিক্রি করা হয় না।</li>' +
        '<li>আপনি চাইলে যেকোনো সময় আপনার সেভ করা চ্যাট বা অ্যাকাউন্ট মুছে ফেলতে পারবেন।</li>' +
        '</ul></div>' +
        '<div class="p-2.5 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1">' +
        '<p class="font-bold text-amber-800">৩. আইনি সহায়তা</p>' +
        '<p class="text-slate-600">• কোনো অপরাধ বা সাইবার হয়রানির অভিযোগে আদালত বা আইনশৃঙ্খলা রক্ষাকারী বাহিনী বৈধ প্রক্রিয়ায় তথ্য চাইলে, দেশের প্রচলিত আইন অনুযায়ী <b>Two Friends</b> কর্তৃপক্ষ প্রয়োজনীয় তথ্য প্রদান করতে বাধ্য থাকবে।</p>' +
        '</div></div>' +
        '<div class="pt-2 border-t">' +
        '<button type="button" id="close-privacy-btn" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer">বুঝেছি (Close)</button>' +
        '</div></div>';
    document.body.appendChild(privacyModal);

    document.getElementById('close-privacy-btn').onclick = function() {
        privacyModal.classList.add('hidden');
    };

    const homeFooter = document.querySelector('#home-screen > div:last-child .flex');
    if (homeFooter) {
        const sep = document.createElement('span');
        sep.className = 'text-slate-300';
        sep.innerText = '|';
        const privacyLink = document.createElement('button');
        privacyLink.type = 'button';
        privacyLink.className = 'text-emerald-700 font-bold hover:underline cursor-pointer';
        privacyLink.innerText = '🔒 প্রাইভেসি';
        privacyLink.onclick = () => privacyModal.classList.remove('hidden');
        homeFooter.appendChild(sep);
        homeFooter.appendChild(privacyLink);
    }
})();
// ইংরেজি ডিফল্ট এবং "বাংলা করুন" বাটনসহ Terms & Privacy Policy সিস্টেম
(function setupBilingualLegalPolicies() {
    let termsLang = 'en';
    let privacyLang = 'en';

    const termsContent = {
        en: {
            title: '📜 Terms & Conditions (18+)',
            toggleBtn: '🌐 বাংলা করুন',
            body: '<p class="text-[10px] text-slate-400">Last Updated: December 2026</p>' +
                '<p>Welcome to <b>Two Friends (Live Stranger Chat)</b>. By using our website, you agree to the following terms:</p>' +
                '<div class="p-2.5 bg-rose-50 border border-rose-200 rounded-xl">' +
                '<p class="font-bold text-rose-700">1. Age Restriction (18+ Only)</p>' +
                '<p>• This website is strictly for users aged <b>18 years or older</b>. Anyone under 18 is strictly prohibited from using this platform.</p>' +
                '</div>' +
                '<div><p class="font-bold text-slate-800">2. Prohibited Behavior (Strict Rules)</p>' +
                '<p>Your account will be permanently banned for any of the following actions:</p>' +
                '<ul class="list-disc pl-4 space-y-1 text-slate-600">' +
                '<li>Sending any obscene, sexually explicit, or offensive text/voice messages.</li>' +
                '<li>Threatening, blackmailing, or abusing other users.</li>' +
                '<li>Spreading false rumors or anything illegal under the laws of Bangladesh.</li>' +
                '<li>Spamming or sharing harmful external links.</li>' +
                '</ul></div>' +
                '<div><p class="font-bold text-slate-800">3. Safety & Disclaimer</p>' +
                '<ul class="list-disc pl-4 space-y-1 text-slate-600">' +
                '<li>Never share personal details (phone number, address, password, or private photos) with strangers.</li>' +
                '<li>Users bear full legal responsibility for their own messages. Two Friends is not liable for user-generated content.</li>' +
                '</ul></div>' +
                '<div><p class="font-bold text-slate-800">4. Moderation & Account Termination</p>' +
                '<p class="text-slate-600">• We reserve the right to ban any account or block IP addresses without prior notice upon receiving reports or rule violations.</p></div>',
            exitBtn: 'Under 18 (Exit)',
            agreeBtn: '✅ I am 18+ & Agree'
        },
        bn: {
            title: '📜 ব্যবহারের শর্তাবলি ও ১৮+ নীতিমালা',
            toggleBtn: '🌐 English',
            body: '<p class="text-[10px] text-slate-400">সর্বশেষ হালনাগাদ: ডিসেম্বর ২০২৬</p>' +
                '<p><b>Two Friends (Live Stranger Chat)</b>-এ আপনাকে স্বাগতম। আমাদের ওয়েবসাইট ব্যবহার করার মাধ্যমে আপনি নিচের শর্তাবলিতে সম্মত হচ্ছেন:</p>' +
                '<div class="p-2.5 bg-rose-50 border border-rose-200 rounded-xl">' +
                '<p class="font-bold text-rose-700">১. বয়সসীমা (Age Restriction)</p>' +
                '<p>• এই ওয়েবসাইটটি শুধুমাত্র <b>১৮ বছর বা তার বেশি বয়সীদের</b> জন্য। ১৮ বছরের কম বয়সী কারও জন্য এই প্ল্যাটফর্ম ব্যবহার করা সম্পূর্ণ নিষিদ্ধ।</p>' +
                '</div>' +
                '<div><p class="font-bold text-slate-800">২. নিষিদ্ধ আচরণ (Strict Rules)</p>' +
                '<ul class="list-disc pl-4 space-y-1 text-slate-600">' +
                '<li>কোনো ধরনের অশ্লীলতা, যৌন হয়রানি বা আপত্তিকর ভয়েস/টেক্সট পাঠানো।</li>' +
                '<li>কাউকে হুমকি দেওয়া, ব্ল্যাকমেইল করা বা গালিগালাজ করা।</li>' +
                '<li>মিথ্যা তথ্য, গুজব বা বাংলাদেশের প্রচলিত আইনবিরোধী কোনো কিছু প্রচার করা।</li>' +
                '<li>স্প্যামিং বা ক্ষতিকর কোনো লিংক শেয়ার করা।</li>' +
                '</ul></div>' +
                '<div><p class="font-bold text-slate-800">৩. নিজ দায়িত্বে চ্যাট করুন (Safety & Disclaimer)</p>' +
                '<ul class="list-disc pl-4 space-y-1 text-slate-600">' +
                '<li>অপরিচিত কাউকে আপনার ব্যক্তিগত তথ্য (ফোন নম্বর, ঠিকানা, পাসওয়ার্ড বা ছবি) দেবেন না।</li>' +
                '<li>চ্যাটে ব্যবহারকারীরা যা লিখবেন বা বলবেন, তার সম্পূর্ণ আইনি দায়ভার ওই ব্যবহারকারীর নিজের। Two Friends কর্তৃপক্ষ এর জন্য দায়ী থাকবে না।</li>' +
                '</ul></div>' +
                '<div><p class="font-bold text-slate-800">৪. মডারেশন ও অ্যাকাউন্ট বাতিল</p>' +
                '<p class="text-slate-600">• কোনো ব্যবহারকারীর বিরুদ্ধে রিপোর্ট এলে বা নিয়ম ভঙ্গের প্রমাণ পেলে কর্তৃপক্ষ কোনো নোটিশ ছাড়াই অ্যাকাউন্ট বন্ধ বা আইপি ব্লক করার পূর্ণ অধিকার রাখে।</p></div>',
            exitBtn: '১৮ বছরের কম (Exit)',
            agreeBtn: '✅ আমি ১৮+ এবং সম্মত'
        }
    };

    const privacyContent = {
        en: {
            title: '🔒 Privacy Policy',
            toggleBtn: '🌐 বাংলা করুন',
            body: '<p class="text-[10px] text-slate-400">Last Updated: December 2026</p>' +
                '<p><b>Two Friends</b> is committed to protecting the privacy of our users.</p>' +
                '<div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">' +
                '<p class="font-bold text-slate-800">1. Information We Collect</p>' +
                '<ul class="list-disc pl-4 space-y-1 text-slate-600">' +
                '<li><b>Account Info:</b> Display name/username and encrypted password if you register an account.</li>' +
                '<li><b>Chat Data:</b> Chat logs may be temporarily stored for the "Saved Chats" feature and platform safety.</li>' +
                '<li><b>Security Info:</b> Device IP address and browser info to prevent spam and abuse.</li>' +
                '</ul></div>' +
                '<div class="p-2.5 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-1">' +
                '<p class="font-bold text-emerald-800">2. Use & Protection of Data</p>' +
                '<ul class="list-disc pl-4 space-y-1 text-slate-600">' +
                '<li>Your personal data is never sold to third parties or advertisers.</li>' +
                '<li>You can delete your saved chats or account at any time.</li>' +
                '</ul></div>' +
                '<div class="p-2.5 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1">' +
                '<p class="font-bold text-amber-800">3. Legal Compliance</p>' +
                '<p class="text-slate-600">• In case of cybercrime or harassment, Two Friends will cooperate with law enforcement agencies under valid legal procedures of Bangladesh.</p>' +
                '</div>',
            closeBtn: 'Close'
        },
        bn: {
            title: '🔒 গোপনীয়তা নীতিমালা (Privacy Policy)',
            toggleBtn: '🌐 English',
            body: '<p class="text-[10px] text-slate-400">সর্বশেষ হালনাগাদ: ডিসেম্বর ২০২৬</p>' +
                '<p><b>Two Friends</b> ব্যবহারকারীদের তথ্যের গোপনীয়তা রক্ষায় প্রতিশ্রুতিবদ্ধ।</p>' +
                '<div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">' +
                '<p class="font-bold text-slate-800">১. আমরা কী তথ্য সংগ্রহ করি</p>' +
                '<ul class="list-disc pl-4 space-y-1 text-slate-600">' +
                '<li><b>অ্যাকাউন্ট তথ্য:</b> স্থায়ী অ্যাকাউন্ট (Sign Up) তৈরি করলে আপনার দেওয়া নাম/ইউজারনেম এবং পাসওয়ার্ড (এনক্রিপ্টেড অবস্থায়)।</li>' +
                '<li><b>চ্যাট ডেটা:</b> \'Saved Chats\' ফিচার সচল রাখতে এবং নিরাপত্তার স্বার্থে চ্যাট লগ সাময়িকভাবে সংরক্ষিত হতে পারে।</li>' +
                '<li><b>নিরাপত্তা তথ্য:</b> অপব্যবহার ও স্প্যাম রোধ করতে আপনার ডিভাইসের আইপি অ্যাড্রেস এবং ব্রাউজারের তথ্য।</li>' +
                '</ul></div>' +
                '<div class="p-2.5 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-1">' +
                '<p class="font-bold text-emerald-800">২. তথ্যের ব্যবহার ও সুরক্ষা</p>' +
                '<ul class="list-disc pl-4 space-y-1 text-slate-600">' +
                '<li>আপনার তথ্য কোনো তৃতীয় পক্ষ বা বিজ্ঞাপনদাতার কাছে বিক্রি করা হয় না।</li>' +
                '<li>আপনি চাইলে যেকোনো সময় আপনার সেভ করা চ্যাট বা অ্যাকাউন্ট মুছে ফেলতে পারবেন।</li>' +
                '</ul></div>' +
                '<div class="p-2.5 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1">' +
                '<p class="font-bold text-amber-800">৩. আইনি সহায়তা</p>' +
                '<p class="text-slate-600">• কোনো অপরাধ বা সাইবার হয়রানির অভিযোগে আদালত বা আইনশৃঙ্খলা রক্ষাকারী বাহিনী বৈধ প্রক্রিয়ায় তথ্য চাইলে, দেশের প্রচলিত আইন অনুযায়ী Two Friends কর্তৃপক্ষ প্রয়োজনীয় তথ্য প্রদান করতে বাধ্য থাকবে।</p>' +
                '</div>',
            closeBtn: 'বন্ধ করুন (Close)'
        }
    };

    // ১. Terms Modal তৈরি
    const tModal = document.createElement('div');
    tModal.className = 'hidden fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50';
    tModal.innerHTML = '<div class="bg-white rounded-2xl max-w-md w-full p-5 space-y-3 shadow-2xl max-h-[88vh] flex flex-col border border-pink-200">' +
        '<div class="border-b pb-2 flex justify-between items-center">' +
        '<h3 id="t-modal-title" class="font-extrabold text-sm text-pink-600"></h3>' +
        '<button type="button" id="t-lang-toggle" class="px-2.5 py-1 bg-pink-50 hover:bg-pink-100 text-pink-600 border border-pink-200 rounded-lg text-[11px] font-bold cursor-pointer"></button>' +
        '</div>' +
        '<div id="t-modal-body" class="overflow-y-auto space-y-2.5 text-xs text-slate-700 leading-relaxed pr-1 flex-1"></div>' +
        '<div class="pt-2 border-t flex gap-2">' +
        '<button type="button" id="t-exit-btn" class="px-3 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"></button>' +
        '<button type="button" id="t-agree-btn" class="flex-1 bg-pink-500 hover:bg-pink-600 text-white text-xs font-bold py-2.5 rounded-xl shadow cursor-pointer"></button>' +
        '</div></div>';
    document.body.appendChild(tModal);

    function renderTerms() {
        const d = termsContent[termsLang];
        document.getElementById('t-modal-title').innerText = d.title;
        document.getElementById('t-lang-toggle').innerText = d.toggleBtn;
        document.getElementById('t-modal-body').innerHTML = d.body;
        document.getElementById('t-exit-btn').innerText = d.exitBtn;
        document.getElementById('t-agree-btn').innerText = d.agreeBtn;
    }
    renderTerms();

    document.getElementById('t-lang-toggle').onclick = () => { termsLang = (termsLang === 'en') ? 'bn' : 'en'; renderTerms(); };
    document.getElementById('t-agree-btn').onclick = () => { localStorage.setItem('tf_terms_accepted_2026', 'true'); tModal.classList.add('hidden'); };
    document.getElementById('t-exit-btn').onclick = () => { window.location.href = 'https://google.com'; };

    if (!localStorage.getItem('tf_terms_accepted_2026')) {
        tModal.classList.remove('hidden');
    }

    const pModal = document.createElement('div');
    pModal.className = 'hidden fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50';
    pModal.innerHTML = '<div class="bg-white rounded-2xl max-w-md w-full p-5 space-y-3 shadow-2xl max-h-[88vh] flex flex-col border border-emerald-200">' +
        '<div class="border-b pb-2 flex justify-between items-center">' +
        '<h3 id="p-modal-title" class="font-extrabold text-sm text-emerald-700"></h3>' +
        '<button type="button" id="p-lang-toggle" class="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-[11px] font-bold cursor-pointer"></button>' +
        '</div>' +
        '<div id="p-modal-body" class="overflow-y-auto space-y-2.5 text-xs text-slate-700 leading-relaxed pr-1 flex-1"></div>' +
        '<div class="pt-2 border-t">' +
        '<button type="button" id="p-close-btn" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer"></button>' +
        '</div></div>';
    document.body.appendChild(pModal);

    function renderPrivacy() {
        const d = privacyContent[privacyLang];
        document.getElementById('p-modal-title').innerText = d.title;
        document.getElementById('p-lang-toggle').innerText = d.toggleBtn;
        document.getElementById('p-modal-body').innerHTML = d.body;
        document.getElementById('p-close-btn').innerText = d.closeBtn;
    }
    renderPrivacy();

    document.getElementById('p-lang-toggle').onclick = () => { privacyLang = (privacyLang === 'en') ? 'bn' : 'en'; renderPrivacy(); };
    document.getElementById('p-close-btn').onclick = () => pModal.classList.add('hidden');

    const homeFooter = document.querySelector('#home-screen > div:last-child .flex');
    if (homeFooter) {
        homeFooter.innerHTML = '<span class="text-slate-400">Account:</span>' +
            '<button onclick="openAuthScreen(\'signup\')" class="text-pink-600 font-bold hover:underline">Sign Up</button>' +
            '<span class="text-slate-300">|</span>' +
            '<button onclick="openAuthScreen(\'login\')" class="text-slate-600 font-bold hover:underline">Login</button>' +
            '<span class="text-slate-300">|</span>' +
            '<button type="button" id="footer-terms-btn" class="text-slate-500 font-bold hover:underline cursor-pointer">Terms</button>' +
            '<span class="text-slate-300">|</span>' +
            '<button type="button" id="footer-privacy-btn" class="text-emerald-700 font-bold hover:underline cursor-pointer">Privacy</button>';

        document.getElementById('footer-terms-btn').onclick = () => { termsLang = 'en'; renderTerms(); tModal.classList.remove('hidden'); };
        document.getElementById('footer-privacy-btn').onclick = () => { privacyLang = 'en'; renderPrivacy(); pModal.classList.remove('hidden'); };
    }
})();

(function setupUltimateChatShield() {
    const blockedRegexList = [
        /(\u09ac\u09be\u09b2|\u09ae\u09be\u09a6\u09be\u099a\u09c1\u09a6|\u09ae\u09be\u09a6\u09be\u09b0\u099a\u09cb\u09a6|\u0996\u09be\u09a8\u0995\u09bf|\u09ae\u09be\u0997\u09bf|\u09b6\u09be\u09b2\u09be|\u09aa\u09c1\u099f\u0995\u09bf|\u099c\u09be\u09b0\u099c|\u09a8\u09a1\u09bf|\u09a8\u099f\u09bf|\u099a\u09c1\u09a4\u09ae\u09be\u09b0\u09be\u09a8\u09bf|\u099a\u09c1\u09a6|\u099a\u09cb\u09a6|\u099a\u099f\u09bf|\u0997\u09b2\u09cd\u09aa\u0995\u09b0\u09bf|\u09b8\u09c7\u0995\u09cd\u09b8|\u09a8\u0997\u09cd\u09a8|\u09b9\u09be\u09b0\u09be\u09ae\u09bf|\u0995\u09c1\u09a4\u09cd\u09a4\u09be)/i,
        /(bal|madachud|madarchod|khanki|magi|shala|putki|jaroj|nodi|noti|chutmarani|chud|chod|choti|chotigolpo|sex|nude|porn|xxx|fuck|bitch|harami|bokachoda|banchod|randi)/i
    ];

    function checkAbusiveContent(rawText) {
        if (!rawText) return false;
        const noSpace = rawText.toLowerCase().replace(/[\s\.\-\_\*\,\!\?\@\#\$\%\^\&\(\)\+\=\/\\\|\~\`\'\"]+/g, '');
        const singleChar = noSpace.replace(/(.)\1+/g, '$1');
        return blockedRegexList.some(rx => rx.test(noSpace) || rx.test(singleChar));
    }
    document.addEventListener('submit', function(e) {
        if (e.target && e.target.id === 'chat-form') {
            const input = document.getElementById('message-input');
            if (input && checkAbusiveContent(input.value)) {
                e.preventDefault();
                e.stopImmediatePropagation();
                alert('🚫 সতর্কবার্তা: এই মেসেজটি পাঠানো সম্ভব নয়! চ্যাটে কোনো প্রকার গালিগালাজ বা অশ্লীল কথা লেখা নিষিদ্ধ।');
                input.value = '';
            }
        }
    }, true);
})();
// Public ও Private গ্রুপ সিস্টেম (Private গ্রুপ লিস্টে দেখাবে না, শুধু লিংক দিয়ে জয়েন করা যাবে)
(function setupPublicPrivateGroups() {
    const groupsBtn = document.getElementById('open-groups-btn');
    if (!groupsBtn) return;

    groupsBtn.onclick = async function() {
        const modal = document.getElementById('social-hub-modal');
        const title = document.getElementById('social-modal-title');
        const body = document.getElementById('social-modal-body');
        if (!modal || !title || !body) return;

        title.innerText = '👥 Chat Groups (Public & Private)';
        body.innerHTML = '<div class="space-y-2 bg-slate-50 p-2.5 rounded-xl border">' +
            '<input id="new-group-name" type="text" maxlength="30" placeholder="নতুন গ্রুপের নাম লিখুন..." class="w-full px-3 py-2 border rounded-xl bg-white">' +
            '<div class="flex items-center justify-between gap-2">' +
            '<select id="new-group-privacy" class="px-2.5 py-2 border rounded-xl bg-white text-xs font-bold text-slate-700">' +
            '<option value="public">🌐 Public (সবাই দেখবে)</option>' +
            '<option value="private">🔒 Private (লিংক ছাড়া দেখাবে না)</option>' +
            '</select>' +
            '<button id="create-group-btn" class="flex-1 py-2 bg-pink-500 text-white font-bold rounded-xl cursor-pointer">+ Create</button>' +
            '</div></div>' +
            '<div class="flex gap-1.5 pt-1">' +
            '<input id="private-join-link" type="text" placeholder="Private গ্রুপের ইনভাইট লিংক দিন..." class="flex-1 px-3 py-1.5 border rounded-xl text-xs">' +
            '<button id="join-by-link-btn" class="px-3 py-1.5 bg-slate-700 text-white font-bold rounded-xl text-xs cursor-pointer">Join</button>' +
            '</div>' +
            '<div class="border-t pt-2"><p class="font-bold text-slate-600 mb-1.5">🌐 Public Groups (সবার জন্য উন্মুক্ত):</p><div id="groups-list-box" class="space-y-1.5"></div></div>';
        modal.classList.remove('hidden');

        async function loadPublicGroups() {
            const gBox = document.getElementById('groups-list-box');
            const { data } = await supabaseClient
                .from('chat_groups')
                .select('*')
                .eq('is_private', false)
                .order('created_at', { ascending: false })
                .limit(20);

            if (!data || data.length === 0) {
                gBox.innerHTML = '<p class="text-slate-400">কোনো পাবলিক গ্রুপ নেই</p>';
                return;
            }
            gBox.innerHTML = data.map(g => {
                const safeName = (g.group_name || 'Group').replace(/'/g, '');
                return '<div class="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border">' +
                    '<span class="font-bold text-slate-700">🌐 ' + safeName + '</span>' +
                    '<button onclick="window._joinGroupChat(\'' + g.id + '\', \'' + safeName + '\')" class="px-3 py-1 bg-pink-500 text-white rounded-lg font-bold text-[11px] cursor-pointer">Join</button>' +
                    '</div>';
            }).join('');
        }

        document.getElementById('create-group-btn').onclick = async function() {
            const gName = document.getElementById('new-group-name').value.trim();
            const isPriv = document.getElementById('new-group-privacy').value === 'private';
            if (!gName || !currentUser) return;

            const { data, error } = await supabaseClient
                .from('chat_groups')
                .insert({ group_name: gName, created_by: currentUser.id, is_private: isPriv })
                .select()
                .single();

            if (!error && data) {
                if (isPriv) {
                    const invLink = window.location.origin + window.location.pathname + '?group=' + data.id;
                    prompt('🔒 আপনার Private গ্রুপ তৈরি হয়েছে! নিচের লিংকটি কপি করে বন্ধুদের দিন (এটি পাবলিক লিস্টে দেখাবে না):', invLink);
                }
                window._joinGroupChat(data.id, data.group_name);
            }
        };

        document.getElementById('join-by-link-btn').onclick = async function() {
            const raw = document.getElementById('private-join-link').value.trim();
            if (!raw) return;
            const gId = raw.includes('group=') ? raw.split('group=')[1].split('&')[0] : raw;
            const { data } = await supabaseClient.from('chat_groups').select('*').eq('id', gId).maybeSingle();
            if (data) {
                window._joinGroupChat(data.id, data.group_name);
            } else {
                alert('❌ ভুল গ্রুপ লিংক বা কোড!');
            }
        };

        await loadPublicGroups();
    };

    // ইনভাইট লিংকে ক্লিক করে ঢুকলে সরাসরি প্রাইভেট গ্রুপে জয়েন করানো
    setTimeout(async () => {
        const params = new URLSearchParams(window.location.search);
        const linkGroupId = params.get('group');
        if (linkGroupId) {
            const { data } = await supabaseClient.from('chat_groups').select('*').eq('id', linkGroupId).maybeSingle();
            if (data && window._joinGroupChat) {
                window._joinGroupChat(data.id, data.group_name);
            }
        }
    }, 1000);
})();
// Public ও Private গ্রুপ সিস্টেম (Private গ্রুপ লিস্টে দেখাবে না, শুধু লিংক দিয়ে জয়েন করা যাবে)
(function setupPublicPrivateGroups() {
    const groupsBtn = document.getElementById('open-groups-btn');
    if (!groupsBtn) return;

    groupsBtn.onclick = async function() {
        const modal = document.getElementById('social-hub-modal');
        const title = document.getElementById('social-modal-title');
        const body = document.getElementById('social-modal-body');
        if (!modal || !title || !body) return;

        title.innerText = '👥 Chat Groups (Public & Private)';
        body.innerHTML = '<div class="space-y-2 bg-slate-50 p-2.5 rounded-xl border">' +
            '<input id="new-group-name" type="text" maxlength="30" placeholder="নতুন গ্রুপের নাম লিখুন..." class="w-full px-3 py-2 border rounded-xl bg-white">' +
            '<div class="flex items-center justify-between gap-2">' +
            '<select id="new-group-privacy" class="px-2.5 py-2 border rounded-xl bg-white text-xs font-bold text-slate-700">' +
            '<option value="public">🌐 Public (সবাই দেখবে)</option>' +
            '<option value="private">🔒 Private (লিংক ছাড়া দেখাবে না)</option>' +
            '</select>' +
            '<button id="create-group-btn" class="flex-1 py-2 bg-pink-500 text-white font-bold rounded-xl cursor-pointer">+ Create</button>' +
            '</div></div>' +
            '<div class="flex gap-1.5 pt-1">' +
            '<input id="private-join-link" type="text" placeholder="Private গ্রুপের ইনভাইট লিংক দিন..." class="flex-1 px-3 py-1.5 border rounded-xl text-xs">' +
            '<button id="join-by-link-btn" class="px-3 py-1.5 bg-slate-700 text-white font-bold rounded-xl text-xs cursor-pointer">Join</button>' +
            '</div>' +
            '<div class="border-t pt-2"><p class="font-bold text-slate-600 mb-1.5">🌐 Public Groups (সবার জন্য উন্মুক্ত):</p><div id="groups-list-box" class="space-y-1.5"></div></div>';
        modal.classList.remove('hidden');

        async function loadPublicGroups() {
            const gBox = document.getElementById('groups-list-box');
            const { data } = await supabaseClient
                .from('chat_groups')
                .select('*')
                .eq('is_private', false)
                .order('created_at', { ascending: false })
                .limit(20);

            if (!data || data.length === 0) {
                gBox.innerHTML = '<p class="text-slate-400">কোনো পাবলিক গ্রুপ নেই</p>';
                return;
            }
            gBox.innerHTML = data.map(g => {
                const safeName = (g.group_name || 'Group').replace(/'/g, '');
                return '<div class="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border">' +
                    '<span class="font-bold text-slate-700">🌐 ' + safeName + '</span>' +
                    '<button onclick="window._joinGroupChat(\'' + g.id + '\', \'' + safeName + '\')" class="px-3 py-1 bg-pink-500 text-white rounded-lg font-bold text-[11px] cursor-pointer">Join</button>' +
                    '</div>';
            }).join('');
        }

        document.getElementById('create-group-btn').onclick = async function() {
            const gName = document.getElementById('new-group-name').value.trim();
            const isPriv = document.getElementById('new-group-privacy').value === 'private';
            if (!gName || !currentUser) return;

            const { data, error } = await supabaseClient
                .from('chat_groups')
                .insert({ group_name: gName, created_by: currentUser.id, is_private: isPriv })
                .select()
                .single();

            if (!error && data) {
                if (isPriv) {
                    const invLink = window.location.origin + window.location.pathname + '?group=' + data.id;
                    prompt('🔒 আপনার Private গ্রুপ তৈরি হয়েছে! নিচের লিংকটি কপি করে বন্ধুদের দিন (এটি পাবলিক লিস্টে দেখাবে না):', invLink);
                }
                window._joinGroupChat(data.id, data.group_name);
            }
        };

        document.getElementById('join-by-link-btn').onclick = async function() {
            const raw = document.getElementById('private-join-link').value.trim();
            if (!raw) return;
            const gId = raw.includes('group=') ? raw.split('group=')[1].split('&')[0] : raw;
            const { data } = await supabaseClient.from('chat_groups').select('*').eq('id', gId).maybeSingle();
            if (data) {
                window._joinGroupChat(data.id, data.group_name);
            } else {
                alert('❌ ভুল গ্রুপ লিংক বা কোড!');
            }
        };

        await loadPublicGroups();
    };

    // ইনভাইট লিংকে ক্লিক করে ঢুকলে সরাসরি প্রাইভেট গ্রুপে জয়েন করানো
    setTimeout(async () => {
        const params = new URLSearchParams(window.location.search);
        const linkGroupId = params.get('group');
        if (linkGroupId) {
            const { data } = await supabaseClient.from('chat_groups').select('*').eq('id', linkGroupId).maybeSingle();
            if (data && window._joinGroupChat) {
                window._joinGroupChat(data.id, data.group_name);
            }
        }
    }, 1000);
})();
// পূর্ণাঙ্গ My Profile Information (দেখা ও পরিবর্তন/Change করার সিস্টেম)
(function setupDetailedProfileManager() {
    const profileBtn = document.getElementById('open-profile-btn');
    if (!profileBtn) return;

    profileBtn.onclick = async function() {
        const modal = document.getElementById('social-hub-modal');
        const title = document.getElementById('social-modal-title');
        const body = document.getElementById('social-modal-body');
        if (!modal || !title || !body || !currentUser) return;

        title.innerText = '👤 My Profile Information';
        body.innerHTML = '<p class="text-center text-slate-400 py-4">প্রোফাইল তথ্য লোড হচ্ছে...</p>';
        modal.classList.remove('hidden');

        const { data: prof } = await supabaseClient
            .from('profiles')
            .select('*')
            .eq('user_id', currentUser.id)
            .maybeSingle();

        const pName = (prof && prof.nickname) ? prof.nickname : (nickname || 'Anonymous');
        const pUser = (prof && prof.username) ? prof.username : '';
        const pBio = (prof && prof.bio) ? prof.bio : 'এখনো কোনো বায়ো দেওয়া হয়নি';
        const pDist = (prof && prof.district) ? prof.district : 'উল্লেখ করা হয়নি';
        let pAvatar = (prof && prof.avatar_url) ? prof.avatar_url : '';
        const pEmail = currentUser.email || 'Guest Account (ইমেইল যুক্ত নেই)';
        const pShortId = currentUser.id.slice(0, 10).toUpperCase();

        function renderViewMode() {
            const avHtml = pAvatar
                ? '<img src="' + pAvatar + '" class="w-20 h-20 rounded-full object-cover mx-auto border-2 border-pink-500 shadow">'
                : '<div class="w-20 h-20 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-3xl mx-auto font-bold border-2 border-pink-300">👤</div>';

            body.innerHTML = '<div class="text-center space-y-1.5 pb-2 border-b">' +
                avHtml +
                '<h4 class="font-extrabold text-base text-slate-800">' + pName + '</h4>' +
                '<p class="text-xs font-bold text-pink-600">@' + (pUser || 'username_not_set') + '</p>' +
                '</div>' +
                '<div class="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">' +
                '<div class="flex justify-between"><span class="text-slate-500 font-semibold">🆔 User ID:</span><span class="font-mono font-bold text-slate-700">' + pShortId + '</span></div>' +
                '<div class="flex justify-between"><span class="text-slate-500 font-semibold">📧 Email:</span><span class="font-bold text-slate-700 truncate max-w-[170px]">' + pEmail + '</span></div>' +
                '<div class="flex justify-between"><span class="text-slate-500 font-semibold">📍 District:</span><span class="font-bold text-slate-700">' + pDist + '</span></div>' +
                '<div class="pt-1 border-t"><span class="text-slate-500 font-semibold block mb-0.5">📝 Bio:</span><p class="text-slate-700 italic">' + pBio + '</p></div>' +
                '</div>' +
                '<button type="button" id="switch-to-edit-profile" class="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-2.5 rounded-xl shadow cursor-pointer">✏️ Change / Edit Profile Info</button>';

            document.getElementById('switch-to-edit-profile').onclick = renderEditMode;
        }

        function renderEditMode() {
            const avHtml = pAvatar
                ? '<img id="edit-av-preview" src="' + pAvatar + '" class="w-16 h-16 rounded-full object-cover mx-auto border-2 border-pink-500">'
                : '<div id="edit-av-preview" class="w-16 h-16 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-2xl mx-auto font-bold">👤</div>';

            body.innerHTML = '<div class="text-center space-y-1.5">' +
                avHtml +
                '<label class="inline-block px-3 py-1 bg-pink-50 text-pink-600 border border-pink-200 rounded-lg font-bold cursor-pointer">📷 Change Photo<input type="file" id="change-av-file" accept="image/*" class="hidden"></label>' +
                '</div>' +
                '<div class="space-y-2">' +
                '<div><label class="font-bold text-slate-600">Name (নাম):</label><input id="chg-name" type="text" value="' + pName + '" class="w-full px-3 py-2 border rounded-xl mt-0.5"></div>' +
                '<div><label class="font-bold text-slate-600">Username (@username):</label><input id="chg-user" type="text" value="' + pUser + '" placeholder="যেমন: rakib24" class="w-full px-3 py-2 border rounded-xl mt-0.5"></div>' +
                '<div><label class="font-bold text-slate-600">District (জেলা):</label><input id="chg-dist" type="text" value="' + (pDist === 'উল্লেখ করা হয়নি' ? '' : pDist) + '" placeholder="যেমন: ঢাকা, ময়মনসিংহ" class="w-full px-3 py-2 border rounded-xl mt-0.5"></div>' +
                '<div><label class="font-bold text-slate-600">Bio (নিজের সম্পর্কে):</label><input id="chg-bio" type="text" maxlength="80" value="' + (pBio === 'এখনো কোনো বায়ো দেওয়া হয়নি' ? '' : pBio) + '" placeholder="সংক্ষেপে কিছু লিখুন..." class="w-full px-3 py-2 border rounded-xl mt-0.5"></div>' +
                (currentUser.email ? '<div><label class="font-bold text-slate-600">New Password (পরিবর্তন করতে চাইলে):</label><input id="chg-pass" type="password" minlength="6" placeholder="নতুন পাসওয়ার্ড (না বদলালে খালি রাখুন)" class="w-full px-3 py-2 border rounded-xl mt-0.5"></div>' : '') +
                '<div class="flex gap-2 pt-1">' +
                '<button type="button" id="cancel-edit-prof" class="px-4 py-2.5 bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer">Cancel</button>' +
                '<button type="button" id="save-chg-prof" class="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2.5 rounded-xl cursor-pointer">💾 Save Changes</button>' +
                '</div></div>';

            document.getElementById('cancel-edit-prof').onclick = renderViewMode;

            document.getElementById('change-av-file').onchange = function(ev) {
                const f = ev.target.files[0];
                if (!f) return;
                const r = new FileReader();
                r.onload = function(e) {
                    const img = new Image();
                    img.onload = function() {
                        const c = document.createElement('canvas');
                        c.width = 120; c.height = 120;
                        c.getContext('2d').drawImage(img, 0, 0, 120, 120);
                        pAvatar = c.toDataURL('image/jpeg', 0.75);
                        const prev = document.getElementById('edit-av-preview');
                        if (prev) prev.outerHTML = '<img id="edit-av-preview" src="' + pAvatar + '" class="w-16 h-16 rounded-full object-cover mx-auto border-2 border-pink-500">';
                    };
                    img.src = e.target.result;
                };
                r.readAsDataURL(f);
            };

            document.getElementById('save-chg-prof').onclick = async function() {
                const newN = document.getElementById('chg-name').value.trim();
                const newU = document.getElementById('chg-user').value.trim().replace(/^@+/, '').toLowerCase().replace(/[^a-z0-9_]/g, '');
                const newD = document.getElementById('chg-dist').value.trim();
                const newB = document.getElementById('chg-bio').value.trim();
                const passEl = document.getElementById('chg-pass');
                const newP = passEl ? passEl.value.trim() : '';

                if (!newN) { alert('নাম খালি রাখা যাবে না!'); return; }

                const { error } = await supabaseClient.from('profiles').upsert({
                    user_id: currentUser.id,
                    nickname: newN,
                    username: newU || null,
                    district: newD || null,
                    bio: newB || null,
                    avatar_url: pAvatar || null,
                    updated_at: new Date().toISOString()
                }, { onConflict: 'user_id' });

                if (error) {
                    alert(error.code === '23505' ? '❌ এই @username টি অন্য কেউ নিয়ে নিয়েছে!' : '❌ সমস্যা হয়েছে: ' + error.message);
                    return;
                }

                if (newP) {
                    if (newP.length < 6) { alert('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে!'); return; }
                    const { error: pErr } = await supabaseClient.auth.updateUser({ password: newP });
                    if (pErr) { alert('⚠️ প্রোফাইল সেভ হয়েছে, কিন্তু পাসওয়ার্ড বদলায়নি: ' + pErr.message); }
                }

                nickname = newN;
                document.getElementById('user-badge').innerText = 'You: ' + nickname + (newU ? ' (@' + newU + ')' : '');
                alert('✅ আপনার প্রোফাইল তথ্য সফলভাবে আপডেট হয়েছে!');
                modal.classList.add('hidden');
            };
        }

        renderViewMode();
    };
})();
// পুরো ওয়েবসাইটের ভাষা পরিবর্তন সিস্টেম (উপরে "🌐 বাংলা / English" বাটন)
(function setupGlobalSiteLanguageSwitcher() {
    let siteLang = localStorage.getItem('tf_site_lang') || 'bn';

    const uiTextMap = {
        en: {
            langBtn: '🌐 বাংলা',
            heroTitle: 'Start Open Chat',
            heroSub: 'Connect instantly with a random stranger or friend',
            nickPlaceholder: 'Enter Nickname (Optional)',
            hideNameText: 'Hide Name (Anonymous) 🕵️',
            startBtn: '🚀 Start Open Chat Now',
            profileBtn: '👤 My Profile',
            searchBtn: '🔍 Find Friends',
            groupsBtn: '👥 Groups',
            savedHeader: '💬 Saved Chats',
            inboxHeader: '🔔 Inbox & Friend Requests',
            friendsHeader: '🤝 My Friends',
            msgPlaceholder: 'Type a message...',
            sendBtn: 'Send',
            nextBtn: 'Next'
        },
        bn: {
            langBtn: '🌐 English',
            heroTitle: 'ওপেন চ্যাট শুরু করুন',
            heroSub: 'অপরিচিত বন্ধু বা নতুন কারো সাথে সরাসরি কথা বলুন',
            nickPlaceholder: 'নিকনেম দিন (না দিলেও সমস্যা নেই)',
            hideNameText: 'নাম হাইড রাখুন (Anonymous) 🕵️',
            startBtn: '🚀 চ্যাট শুরু করুন (Start Chat)',
            profileBtn: '👤 আমার প্রোফাইল',
            searchBtn: '🔍 বন্ধু খুঁজুন',
            groupsBtn: '👥 গ্রুপ চ্যাট',
            savedHeader: '💬 আগের চ্যাটসমূহ',
            inboxHeader: '🔔 ইনবক্স ও ফ্রেন্ড রিকোয়েস্ট',
            friendsHeader: '🤝 আপনার বন্ধু তালিকা',
            msgPlaceholder: 'মেসেজ লিখুন...',
            sendBtn: 'পাঠান',
            nextBtn: 'পরবর্তী'
        }
    };

    function applySiteLanguage() {
        const d = uiTextMap[siteLang];
        const toggleBtn = document.getElementById('global-lang-toggle-btn');
        if (toggleBtn) toggleBtn.innerText = d.langBtn;

        const hTitle = document.querySelector('#home-screen h2');
        if (hTitle) hTitle.innerText = d.heroTitle;

        const hSub = document.querySelector('#home-screen h2 + p');
        if (hSub) hSub.innerText = d.heroSub;

        const nickIn = document.getElementById('open-nickname');
        if (nickIn && !nickIn.disabled) nickIn.placeholder = d.nickPlaceholder;

        const hideSpan = document.querySelector('#hide-name-toggle + span');
        if (hideSpan) hideSpan.innerText = d.hideNameText;

        const startBtn = document.querySelector('#home-screen button.bg-gradient-to-r, #home-screen button.bg-pink-500');
        if (startBtn && startBtn.innerText.includes('Chat')) startBtn.innerText = d.startBtn;

        const pBtn = document.getElementById('open-profile-btn');
        if (pBtn) pBtn.innerText = d.profileBtn;

        const sBtn = document.getElementById('open-search-btn');
        if (sBtn) sBtn.innerText = d.searchBtn;

        const gBtn = document.getElementById('open-groups-btn');
        if (gBtn) gBtn.innerText = d.groupsBtn;

        const inboxTitle = document.querySelector('#live-inbox-section span');
        if (inboxTitle) inboxTitle.innerText = d.inboxHeader;

        const msgIn = document.getElementById('message-input');
        if (msgIn) msgIn.placeholder = d.msgPlaceholder;
    }

    // একদম উপরের নেভিগেশন বারে ভাষা পরিবর্তন বাটন যুক্ত করা
    const topRightBar = document.querySelector('header > div:last-child, #app > div:first-child > div:last-child');
    if (topRightBar && !document.getElementById('global-lang-toggle-btn')) {
        const langBtn = document.createElement('button');
        langBtn.id = 'global-lang-toggle-btn';
        langBtn.type = 'button';
        langBtn.className = 'px-2.5 py-1 bg-white/20 hover:bg-white/30 text-white border border-white/40 rounded-lg text-xs font-bold cursor-pointer';
        langBtn.onclick = function() {
            siteLang = (siteLang === 'bn') ? 'en' : 'bn';
            localStorage.setItem('tf_site_lang', siteLang);
            applySiteLanguage();
        };
        topRightBar.insertBefore(langBtn, topRightBar.firstChild);
    }

    setTimeout(applySiteLanguage, 600);
})();
// স্ক্রিনশটের প্রতিটি কার্ড ও বাটনের জন্য আলাদা সুন্দর পপ-আপ উইন্ডো সিস্টেম
(function setupDedicatedCardPopups() {
    // ১. কমন পপ-আপ মডাল তৈরি করা
    let popOverlay = document.getElementById('tf-unified-popup');
    if (!popOverlay) {
        popOverlay = document.createElement('div');
        popOverlay.id = 'tf-unified-popup';
        popOverlay.className = 'hidden fixed inset-0 bg-black/60 backdrop-blur-[1px] flex items-center justify-center p-4 z-50';
        popOverlay.innerHTML = '<div class="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-pink-100 max-h-[85vh] flex flex-col space-y-3">' +
            '<div class="flex justify-between items-center border-b border-slate-100 pb-2.5">' +
            '<h3 id="tf-pop-title" class="font-extrabold text-sm text-slate-800">Popup</h3>' +
            '<button type="button" id="tf-pop-close" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-600 font-bold text-xs cursor-pointer">✕</button>' +
            '</div>' +
            '<div id="tf-pop-body" class="overflow-y-auto space-y-2.5 text-xs flex-1 pr-0.5"></div>' +
            '</div>';
        document.body.appendChild(popOverlay);

        document.getElementById('tf-pop-close').onclick = () => popOverlay.classList.add('hidden');
        popOverlay.onclick = (e) => { if (e.target === popOverlay) popOverlay.classList.add('hidden'); };
    }

    function openPopup(titleText, bodyHtml) {
        document.getElementById('tf-pop-title').innerText = titleText;
        document.getElementById('tf-pop-body').innerHTML = bodyHtml;
        popOverlay.classList.remove('hidden');
    }

    // ২. টেক্সট মিলিয়ে কার্ড/বাটনে ক্লিক বসানো
    function attachPopupAction(labelMatch, fn) {
        document.querySelectorAll('#home-screen button, #home-screen div').forEach(el => {
            if (el.children.length <= 3 && el.innerText && el.innerText.includes(labelMatch)) {
                el.style.cursor = 'pointer';
                el.onclick = function(e) {
                    e.stopPropagation();
                    fn();
                };
            }
        });
    }

    // ক) ফ্রেন্ড রিকোয়েস্ট পপ-আপ
    async function showFriendRequestsPopup() {
        openPopup('🔔 ফ্রেন্ড রিকোয়েস্ট (Friend Requests)', '<p class="text-center text-slate-400 py-4">লোড হচ্ছে...</p>');
        if (!currentUser) return;
        const { data: reqs } = await supabaseClient.from('user_friends').select('id, user_id').eq('friend_id', currentUser.id);
        const body = document.getElementById('tf-pop-body');
        if (!reqs || reqs.length === 0) {
            body.innerHTML = '<p class="text-center text-slate-400 py-4">কোনো নতুন ফ্রেন্ড রিকোয়েস্ট নেই</p>';
            return;
        }
        const ids = reqs.map(r => r.user_id);
        const { data: profs } = await supabaseClient.from('profiles').select('user_id, nickname, username, avatar_url').in('user_id', ids);
        const pMap = {};
        (profs || []).forEach(p => { pMap[p.user_id] = p; });

        body.innerHTML = reqs.map(r => {
            const p = pMap[r.user_id] || { nickname: 'User #' + r.user_id.slice(0, 5), username: r.user_id.slice(0, 6) };
            const sName = (p.nickname || 'User').replace(/'/g, '');
            const av = p.avatar_url ? '<img src="' + p.avatar_url + '" class="w-9 h-9 rounded-full object-cover">' : '<div class="w-9 h-9 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center font-bold">👤</div>';
            return '<div class="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center gap-2">' +
                '<div class="flex items-center gap-2">' + av + '<div><p class="font-bold text-slate-800">' + sName + '</p><p class="text-[10px] text-slate-400">@' + (p.username || r.user_id.slice(0, 6)) + '</p></div></div>' +
                '<div class="flex gap-1">' +
                '<button onclick="window._popAcceptReq(\'' + r.user_id + '\', \'' + sName + '\')" class="px-2.5 py-1.5 bg-emerald-500 text-white rounded-lg font-bold text-[11px] cursor-pointer">Accept</button>' +
                '<button onclick="window._popDeclineReq(' + r.id + ')" class="px-2 py-1.5 bg-rose-100 text-rose-600 rounded-lg font-bold text-[11px] cursor-pointer">✕</button>' +
                '</div></div>';
        }).join('');
    }

    window._popAcceptReq = async function(senderId, senderName) {
        await supabaseClient.from('user_friends').upsert({ user_id: currentUser.id, friend_id: senderId });
        alert('✅ আপনি এবং ' + senderName + ' এখন বন্ধু!');
        popOverlay.classList.add('hidden');
        updateLiveDashboardCounts();
    };

    window._popDeclineReq = async function(rowId) {
        await supabaseClient.from('user_friends').delete().eq('id', rowId);
        showFriendRequestsPopup();
        updateLiveDashboardCounts();
    };

    // খ) ফ্রেন্ডস লিস্ট পপ-আপ
    async function showFriendsListPopup() {
        openPopup('🤝 আপনার বন্ধু তালিকা (Friends)', '<p class="text-center text-slate-400 py-4">লোড হচ্ছে...</p>');
        if (!currentUser) return;
        const { data: sent } = await supabaseClient.from('user_friends').select('friend_id').eq('user_id', currentUser.id);
        const { data: recv } = await supabaseClient.from('user_friends').select('user_id').eq('friend_id', currentUser.id);
        const set = new Set();
        (sent || []).forEach(r => set.add(r.friend_id));
        (recv || []).forEach(r => set.add(r.user_id));
        set.delete(currentUser.id);

        const body = document.getElementById('tf-pop-body');
        if (set.size === 0) {
            body.innerHTML = '<p class="text-center text-slate-400 py-4">এখনো কোনো বন্ধু যুক্ত হয়নি</p>';
            return;
        }
        const ids = Array.from(set);
        const { data: profs } = await supabaseClient.from('profiles').select('user_id, nickname, username, avatar_url').in('user_id', ids);
        const pMap = {};
        (profs || []).forEach(p => { pMap[p.user_id] = p; });

        body.innerHTML = ids.map(fId => {
            const p = pMap[fId] || { nickname: 'Friend #' + fId.slice(0, 5), username: fId.slice(0, 6) };
            const sName = (p.nickname || 'Friend').replace(/'/g, '');
            const av = p.avatar_url ? '<img src="' + p.avatar_url + '" class="w-9 h-9 rounded-full object-cover">' : '<div class="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">👤</div>';
            return '<div class="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center gap-2">' +
                '<div class="flex items-center gap-2">' + av + '<div><p class="font-bold text-slate-800">' + sName + '</p><p class="text-[10px] text-slate-400">@' + (p.username || fId.slice(0, 6)) + '</p></div></div>' +
                '<button onclick="document.getElementById(\'tf-unified-popup\').classList.add(\'hidden\'); window._startDirectChat(\'' + fId + '\', \'' + sName + '\')" class="px-3 py-1.5 bg-pink-500 text-white rounded-lg font-bold text-[11px] cursor-pointer">Message</button>' +
                '</div>';
        }).join('');
    }

    // গ) পার্সোনাল মেসেজ হিস্ট্রি পপ-আপ
    function showPersonalMessagesPopup() {
        const chats = getStoredChats();
        const keys = Object.keys(chats);
        if (keys.length === 0) {
            openPopup('💬 পার্সোনাল মেসেজ (Personal Messages)', '<p class="text-center text-slate-400 py-4">কোনো পার্সোনাল মেসেজ হিস্ট্রি নেই</p>');
            return;
        }
        const html = keys.reverse().map(k => {
            const c = chats[k];
            const last = c.messages[c.messages.length - 1];
            const prev = last ? (last.audio ? '🎤 Voice message' : last.message) : '';
            return '<div class="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center gap-2">' +
                '<div onclick="document.getElementById(\'tf-unified-popup\').classList.add(\'hidden\'); openSavedChat(\'' + k + '\')" class="cursor-pointer overflow-hidden flex-1">' +
                '<p class="font-bold text-slate-800 truncate">' + c.name + '</p>' +
                '<p class="text-[11px] text-slate-500 truncate">' + prev + '</p></div>' +
                '<button onclick="deleteSavedChatById(event, \'' + k + '\'); document.getElementById(\'tf-unified-popup\').classList.add(\'hidden\');" class="px-2 py-1 bg-rose-100 text-rose-600 rounded-lg font-bold text-[11px] cursor-pointer">🗑️</button>' +
                '</div>';
        }).join('');
        openPopup('💬 পার্সোনাল মেসেজ (Personal Messages)', html);
    }

    // ঘ) নতুন গ্রুপ তৈরি (Create Group) পপ-আপ
    function showCreateGroupPopup() {
        const html = '<div class="space-y-3">' +
            '<div><label class="font-bold text-slate-700 block mb-1">গ্রুপের নাম (Group Name):</label>' +
            '<input id="pop-new-grp-name" type="text" maxlength="30" placeholder="যেমন: বন্ধু আড্ডা গ্রুপ" class="w-full px-3 py-2 border rounded-xl"></div>' +
            '<div><label class="font-bold text-slate-700 block mb-1">গ্রুপের ধরন (Privacy):</label>' +
            '<select id="pop-new-grp-type" class="w-full px-3 py-2 border rounded-xl bg-white font-bold text-slate-700">' +
            '<option value="public">🌐 Public Group (সবাই লিস্টে দেখবে)</option>' +
            '<option value="private">🔒 Private Group (গোপন লিংক ছাড়া দেখাবে না)</option>' +
            '</select></div>' +
            '<button id="pop-create-grp-submit" class="w-full py-2.5 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-xl cursor-pointer">+ Create Group Now</button>' +
            '</div>';
        openPopup('➕ নতুন গ্রুপ তৈরি করুন (Create Group)', html);

        document.getElementById('pop-create-grp-submit').onclick = async function() {
            const gName = document.getElementById('pop-new-grp-name').value.trim();
            const isPriv = document.getElementById('pop-new-grp-type').value === 'private';
            if (!gName || !currentUser) { alert('গ্রুপের নাম লিখুন!'); return; }

            const { data, error } = await supabaseClient
                .from('chat_groups')
                .insert({ group_name: gName, created_by: currentUser.id, is_private: isPriv })
                .select()
                .single();

            if (!error && data) {
                popOverlay.classList.add('hidden');
                if (isPriv) {
                    const link = window.location.origin + window.location.pathname + '?group=' + data.id;
                    prompt('🔒 Private গ্রুপ তৈরি হয়েছে! এই গোপন লিংকটি বন্ধুদের দিন:', link);
                }
                if (window._joinGroupChat) window._joinGroupChat(data.id, data.group_name);
            }
        };
    }

    // ঙ) গ্রুপে যুক্ত হোন (Join Group) পপ-আপ
    async function showJoinGroupPopup() {
        openPopup('👥 গ্রুপে যুক্ত হোন (Join Group)', '<p class="text-center text-slate-400 py-4">গ্রুপ খোঁজা হচ্ছে...</p>');
        const { data } = await supabaseClient.from('chat_groups').select('*').eq('is_private', false).order('created_at', { ascending: false }).limit(20);
        const body = document.getElementById('tf-pop-body');

        const listHtml = (data && data.length)
            ? data.map(g => {
                const sName = (g.group_name || 'Group').replace(/'/g, '');
                return '<div class="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border">' +
                    '<span class="font-bold text-slate-700">🌐 ' + sName + '</span>' +
                    '<button onclick="document.getElementById(\'tf-unified-popup\').classList.add(\'hidden\'); window._joinGroupChat(\'' + g.id + '\', \'' + sName + '\')" class="px-3 py-1 bg-pink-500 text-white rounded-lg font-bold text-[11px] cursor-pointer">Join</button>' +
                    '</div>';
            }).join('')
            : '<p class="text-center text-slate-400 py-2">কোনো পাবলিক গ্রুপ নেই</p>';

        body.innerHTML = '<div class="flex gap-1.5 pb-2 border-b">' +
            '<input id="pop-priv-link" type="text" placeholder="Private গ্রুপের ইনভাইট লিংক দিন..." class="flex-1 px-3 py-1.5 border rounded-xl text-xs">' +
            '<button id="pop-priv-join-btn" class="px-3 py-1.5 bg-slate-700 text-white font-bold rounded-xl text-xs cursor-pointer">Join</button>' +
            '</div>' +
            '<div class="space-y-1.5 pt-1">' + listHtml + '</div>';

        document.getElementById('pop-priv-join-btn').onclick = async function() {
            const raw = document.getElementById('pop-priv-link').value.trim();
            if (!raw) return;
            const gId = raw.includes('group=') ? raw.split('group=')[1].split('&')[0] : raw;
            const { data: grp } = await supabaseClient.from('chat_groups').select('*').eq('id', gId).maybeSingle();
            if (grp) {
                popOverlay.classList.add('hidden');
                if (window._joinGroupChat) window._joinGroupChat(grp.id, grp.group_name);
            } else {
                alert('❌ ভুল গ্রুপ লিংক!');
            }
        };
    }

    // ৩. কার্ডের ভেতরের সংখ্যাগুলো লাইভ আপডেট করা
    async function updateLiveDashboardCounts() {
        if (!currentUser) return;
        const { data: reqs } = await supabaseClient.from('user_friends').select('id').eq('friend_id', currentUser.id);
        const { data: sent } = await supabaseClient.from('user_friends').select('friend_id').eq('user_id', currentUser.id);

        const reqCount = reqs ? reqs.length : 0;
        const fSet = new Set();
        (reqs || []).forEach(r => fSet.add(r.id));
        (sent || []).forEach(r => fSet.add(r.friend_id));

        document.querySelectorAll('#home-screen span, #home-screen p, #home-screen div').forEach(el => {
            if (el.children.length === 0 && el.innerText.includes('ফ্রেন্ড রিকোয়েস্ট')) {
                el.innerText = '🔔 ফ্রেন্ড রিকোয়েস্ট (Friend Requests) [ ' + reqCount + ' ]';
            }
            if (el.children.length === 0 && el.innerText.includes('ফ্রেন্ডস (Friends)')) {
                el.innerText = '🤝 ফ্রেন্ডস (Friends) (' + fSet.size + ' জন)';
            }
        });
    }

    // ৪. সব বাটনের সাথে পপ-আপ যুক্ত করা
    setTimeout(() => {
        attachPopupAction('ফ্রেন্ড রিকোয়েস্ট', showFriendRequestsPopup);
        attachPopupAction('ফ্রেন্ডস (Friends)', showFriendsListPopup);
        attachPopupAction('পার্সোনাল মেসেজ', showPersonalMessagesPopup);
        attachPopupAction('গ্রুপ মেসেজ', showJoinGroupPopup);
        attachPopupAction('গ্রুপে যুক্ত হোন', showJoinGroupPopup);
        attachPopupAction('জনপ্রিয় গ্রুপসমূহ', showJoinGroupPopup);
        attachPopupAction('নতুন গ্রুপ তৈরি করুন', showCreateGroupPopup);
        updateLiveDashboardCounts();
    }, 900);
})();
(function initCleanDashboardPopups() {
    let popOverlay = document.getElementById('tf-unified-popup');
    if (!popOverlay) {
        popOverlay = document.createElement('div');
        popOverlay.id = 'tf-unified-popup';
        popOverlay.className = 'hidden fixed inset-0 bg-black/60 backdrop-blur-[1px] flex items-center justify-center p-4 z-50';
        popOverlay.innerHTML = '<div class="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-pink-100 max-h-[85vh] flex flex-col space-y-3">' +
            '<div class="flex justify-between items-center border-b border-slate-100 pb-2.5">' +
            '<h3 id="tf-pop-title" class="font-extrabold text-sm text-slate-800">Popup</h3>' +
            '<button type="button" id="tf-pop-close" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-600 font-bold text-xs cursor-pointer">✕</button>' +
            '</div>' +
            '<div id="tf-pop-body" class="overflow-y-auto space-y-2.5 text-xs flex-1 pr-0.5"></div>' +
            '</div>';
        document.body.appendChild(popOverlay);
        document.getElementById('tf-pop-close').onclick = () => popOverlay.classList.add('hidden');
        popOverlay.onclick = (e) => { if (e.target === popOverlay) popOverlay.classList.add('hidden'); };
    }

    function openPopup(titleText, bodyHtml) {
        document.getElementById('tf-pop-title').innerText = titleText;
        document.getElementById('tf-pop-body').innerHTML = bodyHtml;
        popOverlay.classList.remove('hidden');
    }

    function bindCardClick(matchText, handler) {
        document.querySelectorAll('#home-screen button, #home-screen div').forEach(el => {
            if (el.children.length <= 3 && el.innerText && el.innerText.includes(matchText)) {
                el.style.cursor = 'pointer';
                el.onclick = function(e) { e.stopPropagation(); handler(); };
            }
        });
    }

    async function showFriendRequestsPopup() {
        openPopup('🔔 ফ্রেন্ড রিকোয়েস্ট (Friend Requests)', '<p class="text-center text-slate-400 py-4">লোড হচ্ছে...</p>');
        if (!currentUser) return;
        const { data: reqs } = await supabaseClient.from('user_friends').select('id, user_id').eq('friend_id', currentUser.id);
        const body = document.getElementById('tf-pop-body');
        if (!reqs || reqs.length === 0) {
            body.innerHTML = '<p class="text-center text-slate-400 py-4">কোনো নতুন ফ্রেন্ড রিকোয়েস্ট নেই</p>';
            return;
        }
        const ids = reqs.map(r => r.user_id);
        const { data: profs } = await supabaseClient.from('profiles').select('user_id, nickname, username, avatar_url').in('user_id', ids);
        const pMap = {};
        (profs || []).forEach(p => { pMap[p.user_id] = p; });

        body.innerHTML = reqs.map(r => {
            const p = pMap[r.user_id] || { nickname: 'User #' + r.user_id.slice(0, 5), username: r.user_id.slice(0, 6) };
            const sName = (p.nickname || 'User').replace(/'/g, '');
            const av = p.avatar_url ? '<img src="' + p.avatar_url + '" class="w-9 h-9 rounded-full object-cover">' : '<div class="w-9 h-9 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center font-bold">👤</div>';
            return '<div class="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center gap-2">' +
                '<div class="flex items-center gap-2">' + av + '<div><p class="font-bold text-slate-800">' + sName + '</p><p class="text-[10px] text-slate-400">@' + (p.username || r.user_id.slice(0, 6)) + '</p></div></div>' +
                '<div class="flex gap-1">' +
                '<button onclick="window._popAcceptReq(\'' + r.user_id + '\', \'' + sName + '\')" class="px-2.5 py-1.5 bg-emerald-500 text-white rounded-lg font-bold text-[11px] cursor-pointer">Accept</button>' +
                '<button onclick="window._popDeclineReq(' + r.id + ')" class="px-2 py-1.5 bg-rose-100 text-rose-600 rounded-lg font-bold text-[11px] cursor-pointer">✕</button>' +
                '</div></div>';
        }).join('');
    }

    window._popAcceptReq = async function(senderId, senderName) {
        await supabaseClient.from('user_friends').upsert({ user_id: currentUser.id, friend_id: senderId });
        alert('✅ আপনি এবং ' + senderName + ' এখন বন্ধু!');
        popOverlay.classList.add('hidden');
    };

    window._popDeclineReq = async function(rowId) {
        await supabaseClient.from('user_friends').delete().eq('id', rowId);
        showFriendRequestsPopup();
    };

    async function showFriendsListPopup() {
        openPopup('🤝 আপনার বন্ধু তালিকা (Friends)', '<p class="text-center text-slate-400 py-4">লোড হচ্ছে...</p>');
        if (!currentUser) return;
        const { data: sent } = await supabaseClient.from('user_friends').select('friend_id').eq('user_id', currentUser.id);
        const { data: recv } = await supabaseClient.from('user_friends').select('user_id').eq('friend_id', currentUser.id);
        const set = new Set();
        (sent || []).forEach(r => set.add(r.friend_id));
        (recv || []).forEach(r => set.add(r.user_id));
        set.delete(currentUser.id);

        const body = document.getElementById('tf-pop-body');
        if (set.size === 0) {
            body.innerHTML = '<p class="text-center text-slate-400 py-4">এখনো কোনো বন্ধু যুক্ত হয়নি</p>';
            return;
        }
        const ids = Array.from(set);
        const { data: profs } = await supabaseClient.from('profiles').select('user_id, nickname, username, avatar_url').in('user_id', ids);
        const pMap = {};
        (profs || []).forEach(p => { pMap[p.user_id] = p; });

        body.innerHTML = ids.map(fId => {
            const p = pMap[fId] || { nickname: 'Friend #' + fId.slice(0, 5), username: fId.slice(0, 6) };
            const sName = (p.nickname || 'Friend').replace(/'/g, '');
            const av = p.avatar_url ? '<img src="' + p.avatar_url + '" class="w-9 h-9 rounded-full object-cover">' : '<div class="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">👤</div>';
            return '<div class="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center gap-2">' +
                '<div class="flex items-center gap-2">' + av + '<div><p class="font-bold text-slate-800">' + sName + '</p><p class="text-[10px] text-slate-400">@' + (p.username || fId.slice(0, 6)) + '</p></div></div>' +
                '<button onclick="document.getElementById(\'tf-unified-popup\').classList.add(\'hidden\'); window._startDirectChat(\'' + fId + '\', \'' + sName + '\')" class="px-3 py-1.5 bg-pink-500 text-white rounded-lg font-bold text-[11px] cursor-pointer">Message</button>' +
                '</div>';
        }).join('');
    }

    function showPersonalMessagesPopup() {
        const chats = getStoredChats();
        const keys = Object.keys(chats);
        if (keys.length === 0) {
            openPopup('💬 পার্সোনাল মেসেজ (Personal Messages)', '<p class="text-center text-slate-400 py-4">কোনো পার্সোনাল মেসেজ হিস্ট্রি নেই</p>');
            return;
        }
        const html = keys.reverse().map(k => {
            const c = chats[k];
            const last = c.messages[c.messages.length - 1];
            const prev = last ? (last.audio ? '🎤 Voice message' : last.message) : '';
            return '<div class="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center gap-2">' +
                '<div onclick="document.getElementById(\'tf-unified-popup\').classList.add(\'hidden\'); openSavedChat(\'' + k + '\')" class="cursor-pointer overflow-hidden flex-1">' +
                '<p class="font-bold text-slate-800 truncate">' + c.name + '</p>' +
                '<p class="text-[11px] text-slate-500 truncate">' + prev + '</p></div>' +
                '<button onclick="deleteSavedChatById(event, \'' + k + '\'); document.getElementById(\'tf-unified-popup\').classList.add(\'hidden\');" class="px-2 py-1 bg-rose-100 text-rose-600 rounded-lg font-bold text-[11px] cursor-pointer">🗑️</button>' +
                '</div>';
        }).join('');
        openPopup('💬 পার্সোনাল মেসেজ (Personal Messages)', html);
    }

    function showCreateGroupPopup() {
        const html = '<div class="space-y-3">' +
            '<div><label class="font-bold text-slate-700 block mb-1">গ্রুপের নাম (Group Name):</label>' +
            '<input id="pop-new-grp-name" type="text" maxlength="30" placeholder="যেমন: বন্ধু আড্ডা গ্রুপ" class="w-full px-3 py-2 border rounded-xl"></div>' +
            '<div><label class="font-bold text-slate-700 block mb-1">গ্রুপের ধরন (Privacy):</label>' +
            '<select id="pop-new-grp-type" class="w-full px-3 py-2 border rounded-xl bg-white font-bold text-slate-700">' +
            '<option value="public">🌐 Public Group (সবাই লিস্টে দেখবে)</option>' +
            '<option value="private">🔒 Private Group (গোপন লিংক ছাড়া দেখাবে না)</option>' +
            '</select></div>' +
            '<button id="pop-create-grp-submit" class="w-full py-2.5 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-xl cursor-pointer">+ Create Group Now</button>' +
            '</div>';
        openPopup('➕ নতুন গ্রুপ তৈরি করুন (Create Group)', html);

        document.getElementById('pop-create-grp-submit').onclick = async function() {
            const gName = document.getElementById('pop-new-grp-name').value.trim();
            const isPriv = document.getElementById('pop-new-grp-type').value === 'private';
            if (!gName || !currentUser) { alert('গ্রুপের নাম লিখুন!'); return; }

            const { data, error } = await supabaseClient.from('chat_groups').insert({ group_name: gName, created_by: currentUser.id, is_private: isPriv }).select().single();
            if (!error && data) {
                popOverlay.classList.add('hidden');
                if (isPriv) {
                    const link = window.location.origin + window.location.pathname + '?group=' + data.id;
                    prompt('🔒 Private গ্রুপ তৈরি হয়েছে! এই গোপন লিংকটি বন্ধুদের দিন:', link);
                }
                if (window._joinGroupChat) window._joinGroupChat(data.id, data.group_name);
            }
        };
    }

    async function showJoinGroupPopup() {
        openPopup('👥 গ্রুপে যুক্ত হোন (Join Group)', '<p class="text-center text-slate-400 py-4">গ্রুপ খোঁজা হচ্ছে...</p>');
        const { data } = await supabaseClient.from('chat_groups').select('*').eq('is_private', false).order('created_at', { ascending: false }).limit(20);
        const body = document.getElementById('tf-pop-body');

        const listHtml = (data && data.length)
            ? data.map(g => {
                const sName = (g.group_name || 'Group').replace(/'/g, '');
                return '<div class="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border">' +
                    '<span class="font-bold text-slate-700">🌐 ' + sName + '</span>' +
                    '<button onclick="document.getElementById(\'tf-unified-popup\').classList.add(\'hidden\'); window._joinGroupChat(\'' + g.id + '\', \'' + sName + '\')" class="px-3 py-1 bg-pink-500 text-white rounded-lg font-bold text-[11px] cursor-pointer">Join</button>' +
                    '</div>';
            }).join('')
            : '<p class="text-center text-slate-400 py-2">কোনো পাবলিক গ্রুপ নেই</p>';

        body.innerHTML = '<div class="flex gap-1.5 pb-2 border-b">' +
            '<input id="pop-priv-link" type="text" placeholder="Private গ্রুপের ইনভাইট লিংক দিন..." class="flex-1 px-3 py-1.5 border rounded-xl text-xs">' +
            '<button id="pop-priv-join-btn" class="px-3 py-1.5 bg-slate-700 text-white font-bold rounded-xl text-xs cursor-pointer">Join</button>' +
            '</div>' +
            '<div class="space-y-1.5 pt-1">' + listHtml + '</div>';

        document.getElementById('pop-priv-join-btn').onclick = async function() {
            const raw = document.getElementById('pop-priv-link').value.trim();
            if (!raw) return;
            const gId = raw.includes('group=') ? raw.split('group=')[1].split('&')[0] : raw;
            const { data: grp } = await supabaseClient.from('chat_groups').select('*').eq('id', gId).maybeSingle();
            if (grp) {
                popOverlay.classList.add('hidden');
                if (window._joinGroupChat) window._joinGroupChat(grp.id, grp.group_name);
            } else {
                alert('❌ ভুল গ্রুপ লিংক!');
            }
        };
    }

    setTimeout(() => {
        bindCardClick('ফ্রেন্ড রিকোয়েস্ট', showFriendRequestsPopup);
        bindCardClick('ফ্রেন্ডস (Friends)', showFriendsListPopup);
        bindCardClick('পার্সোনাল মেসেজ', showPersonalMessagesPopup);
        bindCardClick('গ্রুপ মেসেজ', showJoinGroupPopup);
        bindCardClick('গ্রুপে যুক্ত হোন', showJoinGroupPopup);
        bindCardClick('জনপ্রিয় গ্রুপসমূহ', showJoinGroupPopup);
        bindCardClick('নতুন গ্রুপ তৈরি করুন', showCreateGroupPopup);
    }, 900);
})();
// ড্যাশবোর্ডের সব বাটন ও কার্ডে গ্লোবাল ক্লিক ইভেন্ট যুক্ত করা (১০০% কাজ করবে)
(function enableGlobalDashboardClicks() {
    document.addEventListener('click', function(e) {
        const home = document.getElementById('home-screen');
        if (!home || home.classList.contains('hidden')) return;

        // পপ-আপের ভেতরে ক্লিক করলে কিছু করবে না
        if (e.target.closest('#tf-unified-popup') || e.target.closest('#social-hub-modal')) return;

        const targetEl = e.target.closest('button, div.border, div.rounded-xl, div.rounded-2xl');
        if (!targetEl || !home.contains(targetEl)) return;

        const txt = targetEl.innerText || '';

        if (txt.includes('প্রোফাইল') || txt.includes('Profile')) {
            const pBtn = document.getElementById('open-profile-btn');
            if (pBtn) pBtn.click();
        } else if (txt.includes('ফ্রেন্ড রিকোয়েস্ট') || txt.includes('Friend Requests')) {
            const sBtn = document.getElementById('open-search-btn');
            if (sBtn) sBtn.click();
        } else if (txt.includes('ফ্রেন্ডস (Friends)') || txt.includes('View Friend List')) {
            const sBtn = document.getElementById('open-search-btn');
            if (sBtn) sBtn.click();
        } else if (txt.includes('নতুন গ্রুপ তৈরি করুন') || txt.includes('Create Group')) {
            const gBtn = document.getElementById('open-groups-btn');
            if (gBtn) gBtn.click();
        } else if (txt.includes('গ্রুপে যুক্ত হোন') || txt.includes('Join Group') || txt.includes('জনপ্রিয় গ্রুপসমূহ') || txt.includes('গ্রুপ মেসেজ')) {
            const gBtn = document.getElementById('open-groups-btn');
            if (gBtn) gBtn.click();
        } else if (txt.includes('পার্সোনাল মেসেজ') || txt.includes('Personal Messages')) {
            const sBtn = document.getElementById('open-search-btn');
            if (sBtn) sBtn.click();
        } else if (txt.includes('Blocked List')) {
            const blocked = JSON.parse(localStorage.getItem('tf_blocked_users') || '[]');
            alert(blocked.length ? ('🚫 Blocked Users:\n' + blocked.join(', ')) : '✅ আপনার ব্লক লিস্টে কেউ নেই।');
        }
    });
})();
// স্ক্রিনশটের হুবহু নতুন কার্ড ড্যাশবোর্ড UI এবং প্রতিটি বাটনের আলাদা পপ-আপ সিস্টেম
(function renderExactScreenshotDashboard() {
    const homeScreen = document.getElementById('home-screen');
    if (!homeScreen || document.getElementById('custom-card-dashboard')) return;

    // ১. পুরনো হোম স্ক্রিনের এলিমেন্ট লুকিয়ে নতুন কার্ড ড্যাশবোর্ড বসানো
    Array.from(homeScreen.children).forEach(ch => ch.classList.add('hidden'));

    const dash = document.createElement('div');
    dash.id = 'custom-card-dashboard';
    dash.className = 'w-full max-w-md mx-auto space-y-3 py-2 text-left';
    dash.innerHTML = '' +
        // প্রোফাইল কার্ড
        '<div class="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">' +
        '  <div class="flex items-center gap-3">' +
        '    <div id="dash-avatar-box" class="w-11 h-11 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-xl font-bold border">👤</div>' +
        '    <div><p id="dash-prof-name" class="font-extrabold text-sm text-slate-800">Anonymous</p><p id="dash-prof-sub" class="text-[11px] text-slate-400">You: Anonymous</p></div>' +
        '  </div>' +
        '  <button type="button" id="dash-btn-profile" class="px-3 py-1.5 bg-slate-50 hover:bg-pink-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold cursor-pointer">👤 প্রোফাইল (Profile)</button>' +
        '</div>' +

        // সার্চ বার কার্ড
        '<div class="bg-white p-2 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-2">' +
        '  <input id="dash-search-input" type="text" placeholder="🔍 বন্ধু বা আইডি খুঁজুন (Search)" class="flex-1 px-3 py-1.5 text-xs focus:outline-none">' +
        '  <button type="button" id="dash-search-btn" class="px-3 py-1.5 bg-slate-100 hover:bg-pink-500 hover:text-white rounded-xl text-xs font-bold cursor-pointer">🔍</button>' +
        '</div>' +

        // ওপেন চ্যাট কার্ড
        '<div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs text-center space-y-2.5">' +
        '  <h3 class="font-bold text-sm text-slate-800">আপনাকে স্বাগতম</h3>' +
        '  <input id="dash-nick-input" type="text" maxlength="20" placeholder="নিকনেম দিন (না দিলেও সমস্যা নেই)" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-center focus:outline-none focus:border-pink-400">' +
        '  <label class="flex items-center justify-center gap-2 text-xs text-slate-600 cursor-pointer select-none">' +
        '    <input id="dash-hide-name" type="checkbox" checked class="w-4 h-4 accent-pink-600 rounded">' +
        '    <span>নাম হাইড রাখুন (Anonymous) 🕵️</span>' +
        '  </label>' +
        '  <button type="button" id="dash-start-chat-btn" class="w-full py-3 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-bold text-xs rounded-xl shadow cursor-pointer">💬 চ্যাট শুরু করুন (Start Chat)</button>' +
        '</div>' +

        // চ্যাট হিস্ট্রি কার্ড
        '<div class="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs space-y-2.5">' +
        '  <div class="flex justify-between items-center">' +
        '    <span class="font-extrabold text-xs text-slate-800">📜 চ্যাট হিস্ট্রি (Chat History)</span>' +
        '    <button type="button" id="dash-btn-blocked" class="px-2.5 py-1 bg-slate-100 hover:bg-rose-50 text-slate-600 border rounded-lg text-[10px] font-bold cursor-pointer">🚫 Blocked List</button>' +
        '  </div>' +
        '  <div class="grid grid-cols-2 gap-2">' +
        '    <div id="dash-card-grp-msg" class="p-2.5 bg-slate-50 hover:bg-pink-50 border border-slate-200 rounded-xl cursor-pointer">' +
        '      <p class="font-bold text-[11px] text-slate-800">👥 গ্রুপ মেসেজ (Group Messages)</p>' +
        '      <p class="text-[10px] text-slate-400 mt-0.5">ক্লিক করে গ্রুপ দেখুন</p>' +
        '    </div>' +
        '    <div id="dash-card-pers-msg" class="p-2.5 bg-slate-50 hover:bg-pink-50 border border-slate-200 rounded-xl cursor-pointer">' +
        '      <p class="font-bold text-[11px] text-slate-800">💬 পার্সোনাল মেসেজ (Personal Messages)</p>' +
        '      <p id="dash-saved-count-txt" class="text-[10px] text-slate-400 mt-0.5">কোনো পার্সোনাল মেসেজ খালি</p>' +
        '    </div>' +
        '  </div>' +
        '</div>' +

        // গ্রুপ চ্যাট কার্ড
        '<div class="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs space-y-2.5">' +
        '  <div class="flex justify-between items-center">' +
        '    <span class="font-extrabold text-xs text-pink-600">👥 গ্রুপ চ্যাট (Group Chat)</span>' +
        '    <button type="button" id="dash-btn-popular-grp" class="px-2.5 py-1 bg-slate-100 text-slate-600 border rounded-lg text-[10px] font-bold cursor-pointer">জনপ্রিয় গ্রুপসমূহ</button>' +
        '  </div>' +
        '  <div class="grid grid-cols-2 gap-2">' +
        '    <button type="button" id="dash-btn-join-grp" class="py-2 px-2 bg-slate-50 hover:bg-pink-50 border border-slate-200 rounded-xl text-[11px] font-bold text-slate-700 cursor-pointer">👥 গ্রুপে যুক্ত হোন (Join Group)</button>' +
        '    <button type="button" id="dash-btn-create-grp" class="py-2 px-2 bg-slate-50 hover:bg-pink-50 border border-slate-200 rounded-xl text-[11px] font-bold text-slate-700 cursor-pointer">➕ নতুন গ্রুপ তৈরি করুন (Create Group)</button>' +
        '  </div>' +
        '</div>' +

        // পার্সোনাল চ্যাট কার্ড
        '<div class="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs space-y-2.5">' +
        '  <p class="font-extrabold text-xs text-pink-600">💬 পার্সোনাল চ্যাট (Personal Chat)</p>' +
        '  <p class="text-[11px] font-bold text-slate-600">🔔 ইনবক্স ও ফ্রেন্ড রিকোয়েস্ট (Inbox & Requests)</p>' +
        '  <div class="grid grid-cols-2 gap-2">' +
        '    <div id="dash-card-requests" class="p-2.5 bg-slate-50 hover:bg-pink-50 border border-slate-200 rounded-xl cursor-pointer">' +
        '      <p id="dash-req-label" class="font-bold text-[11px] text-slate-800">🔔 ফ্রেন্ড রিকোয়েস্ট [ 0 ]</p>' +
        '      <p class="text-[10px] text-slate-400 mt-0.5">রিকোয়েস্ট ওপেন করুন • View Requests</p>' +
        '    </div>' +
        '    <div id="dash-card-friends" class="p-2.5 bg-slate-50 hover:bg-pink-50 border border-slate-200 rounded-xl cursor-pointer">' +
        '      <p id="dash-frnd-label" class="font-bold text-[11px] text-slate-800">🤝 ফ্রেন্ডস (Friends) (0 জন)</p>' +
        '      <p class="text-[10px] text-slate-400 mt-0.5">বন্ধু তালিকা দেখুন • View Friend List</p>' +
        '    </div>' +
        '  </div>' +
        '  <p class="text-[10px] text-center text-slate-400 pt-1">যেকোনো বাটনে ক্লিক করে পপ-আপ উইন্ডো ওপেন করুন (Click to open popup window)</p>' +
        '</div>';

    homeScreen.insertBefore(dash, homeScreen.firstChild);
    // ফুটারটি আবার দেখানো
    const footerEl = homeScreen.lastElementChild;
    if (footerEl) footerEl.classList.remove('hidden');

    // ২. প্রতিটি বাটন ও কার্ডের সাথে পপ-আপ যুক্ত করা
    const hideChk = document.getElementById('dash-hide-name');
    const nickBox = document.getElementById('dash-nick-input');
    nickBox.disabled = true;
    nickBox.placeholder = 'আপনার নাম হাইড করা আছে 🕵️';

    hideChk.onchange = function() {
        if (hideChk.checked) {
            nickBox.value = ''; nickBox.disabled = true; nickBox.placeholder = 'আপনার নাম হাইড করা আছে 🕵️';
        } else {
            nickBox.disabled = false; nickBox.placeholder = 'নিকনেম দিন (না দিলেও সমস্যা নেই)';
        }
    };

    document.getElementById('dash-start-chat-btn').onclick = async function() {
        const val = nickBox.value.trim();
        nickname = (hideChk.checked || !val) ? 'Anonymous' : val;
        await startOpenChat();
    };

    document.getElementById('dash-btn-profile').onclick = () => {
        const btn = document.getElementById('open-profile-btn');
        if (btn) btn.click();
    };

    function openSearchModalWithQuery(q) {
        const btn = document.getElementById('open-search-btn');
        if (btn) btn.click();
        if (q) {
            setTimeout(() => {
                const sIn = document.getElementById('search-user-input');
                const rBtn = document.getElementById('run-user-search');
                if (sIn && rBtn) { sIn.value = q; rBtn.click(); }
            }, 150);
        }
    }

    document.getElementById('dash-search-btn').onclick = () => openSearchModalWithQuery(document.getElementById('dash-search-input').value.trim());
    document.getElementById('dash-search-input').onkeydown = (e) => { if (e.key === 'Enter') openSearchModalWithQuery(e.target.value.trim()); };

    document.getElementById('dash-card-grp-msg').onclick = () => { const b = document.getElementById('open-groups-btn'); if (b) b.click(); };
    document.getElementById('dash-btn-popular-grp').onclick = () => { const b = document.getElementById('open-groups-btn'); if (b) b.click(); };
    document.getElementById('dash-btn-join-grp').onclick = () => { const b = document.getElementById('open-groups-btn'); if (b) b.click(); };
    document.getElementById('dash-btn-create-grp').onclick = () => { const b = document.getElementById('open-groups-btn'); if (b) b.click(); };
    document.getElementById('dash-card-requests').onclick = () => openSearchModalWithQuery('');
    document.getElementById('dash-card-friends').onclick = () => openSearchModalWithQuery('');

    document.getElementById('dash-card-pers-msg').onclick = () => {
        const chats = getStoredChats();
        const keys = Object.keys(chats);
        if (!keys.length) { alert('কোনো সেভ করা পার্সোনাল মেসেজ নেই।'); return; }
        openSavedChat(keys[keys.length - 1]);
    };

    document.getElementById('dash-btn-blocked').onclick = () => {
        const blocked = JSON.parse(localStorage.getItem('tf_blocked_users') || '[]');
        alert(blocked.length ? ('🚫 Blocked Users:\n' + blocked.join(', ')) : '✅ আপনার ব্লক লিস্টে কেউ নেই।');
    };

    setTimeout(async () => {
        if (!currentUser) return;
        const { data: prof } = await supabaseClient.from('profiles').select('nickname, username, avatar_url').eq('user_id', currentUser.id).maybeSingle();
        if (prof) {
            document.getElementById('dash-prof-name').innerText = prof.nickname || 'Anonymous';
            document.getElementById('dash-prof-sub').innerText = prof.username ? ('@' + prof.username) : ('You: ' + (prof.nickname || 'Anonymous'));
            if (prof.avatar_url) {
                const avBox = document.getElementById('dash-avatar-box');
                if (avBox) avBox.outerHTML = '<img src="' + prof.avatar_url + '" class="w-11 h-11 rounded-full object-cover border border-pink-400">';
            }
        }
        const { data: reqs } = await supabaseClient.from('user_friends').select('id').eq('friend_id', currentUser.id);
        const { data: sent } = await supabaseClient.from('user_friends').select('friend_id').eq('user_id', currentUser.id);
        document.getElementById('dash-req-label').innerText = '🔔 ফ্রেন্ড রিকোয়েস্ট [ ' + (reqs ? reqs.length : 0) + ' ]';
        document.getElementById('dash-frnd-label').innerText = '🤝 ফ্রেন্ডস (Friends) (' + (sent ? sent.length : 0) + ' জন)';

        const savedCount = Object.keys(getStoredChats()).length;
        if (savedCount > 0) document.getElementById('dash-saved-count-txt').innerText = savedCount + 'টি সেভ করা চ্যাট আছে';
    }, 1000);
})();
// স্ক্রিনশটের হুবহু কার্ড ড্যাশবোর্ড UI এবং সব বাটনের আলাদা পপ-আপ সিস্টেম
(function activateFinalCardDashboard() {
    const home = document.getElementById('home-screen');
    if (!home || document.getElementById('final-card-ui')) return;

    Array.from(home.children).forEach(el => el.classList.add('hidden'));

    const ui = document.createElement('div');
    ui.id = 'final-card-ui';
    ui.className = 'w-full max-w-md mx-auto space-y-3 py-2 text-left';
    ui.innerHTML =
        '<div class="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">' +
        '  <div class="flex items-center gap-3">' +
        '    <div id="fc-avatar" class="w-11 h-11 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-xl font-bold border">👤</div>' +
        '    <div><p id="fc-name" class="font-extrabold text-sm text-slate-800">Anonymous</p><p id="fc-sub" class="text-[11px] text-slate-400">You: Anonymous</p></div>' +
        '  </div>' +
        '  <button type="button" id="fc-btn-prof" class="px-3 py-1.5 bg-slate-50 hover:bg-pink-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold cursor-pointer">👤 প্রোফাইল (Profile)</button>' +
        '</div>' +

        '<div class="bg-white p-2 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-2">' +
        '  <input id="fc-search-in" type="text" placeholder="🔍 বন্ধু বা আইডি খুঁজুন (Search)" class="flex-1 px-3 py-1.5 text-xs focus:outline-none">' +
        '  <button type="button" id="fc-search-btn" class="px-3 py-1.5 bg-slate-100 hover:bg-pink-500 hover:text-white rounded-xl text-xs font-bold cursor-pointer">🔍</button>' +
        '</div>' +

        '<div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs text-center space-y-2.5">' +
        '  <h3 class="font-bold text-sm text-slate-800">আপনাকে স্বাগতম</h3>' +
        '  <input id="fc-nick-in" type="text" maxlength="20" disabled placeholder="আপনার নাম হাইড করা আছে 🕵️" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-center">' +
        '  <label class="flex items-center justify-center gap-2 text-xs text-slate-600 cursor-pointer select-none">' +
        '    <input id="fc-hide-chk" type="checkbox" checked class="w-4 h-4 accent-pink-600 rounded">' +
        '    <span>নাম হাইড রাখুন (Anonymous) 🕵️</span>' +
        '  </label>' +
        '  <button type="button" id="fc-start-btn" class="w-full py-3 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-bold text-xs rounded-xl shadow cursor-pointer">💬 চ্যাট শুরু করুন (Start Chat)</button>' +
        '</div>' +

        '<div class="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs space-y-2.5">' +
        '  <div class="flex justify-between items-center">' +
        '    <span class="font-extrabold text-xs text-slate-800">📜 চ্যাট হিস্ট্রি (Chat History)</span>' +
        '    <button type="button" id="fc-btn-blocked" class="px-2.5 py-1 bg-slate-100 hover:bg-rose-50 text-slate-600 border rounded-lg text-[10px] font-bold cursor-pointer">🚫 Blocked List</button>' +
        '  </div>' +
        '  <div class="grid grid-cols-2 gap-2">' +
        '    <div id="fc-card-grp" class="p-2.5 bg-slate-50 hover:bg-pink-50 border border-slate-200 rounded-xl cursor-pointer">' +
        '      <p class="font-bold text-[11px] text-slate-800">👥 গ্রুপ মেসেজ (Group Messages)</p>' +
        '      <p class="text-[10px] text-slate-400 mt-0.5">ক্লিক করে গ্রুপ দেখুন</p>' +
        '    </div>' +
        '    <div id="fc-card-pers" class="p-2.5 bg-slate-50 hover:bg-pink-50 border border-slate-200 rounded-xl cursor-pointer">' +
        '      <p class="font-bold text-[11px] text-slate-800">💬 পার্সোনাল মেসেজ (Personal Messages)</p>' +
        '      <p id="fc-saved-txt" class="text-[10px] text-slate-400 mt-0.5">কোনো পার্সোনাল মেসেজ খালি</p>' +
        '    </div>' +
        '  </div>' +
        '</div>' +

        '<div class="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs space-y-2.5">' +
        '  <div class="flex justify-between items-center">' +
        '    <span class="font-extrabold text-xs text-pink-600">👥 গ্রুপ চ্যাট (Group Chat)</span>' +
        '    <button type="button" id="fc-btn-popgrp" class="px-2.5 py-1 bg-slate-100 text-slate-600 border rounded-lg text-[10px] font-bold cursor-pointer">জনপ্রিয় গ্রুপসমূহ</button>' +
        '  </div>' +
        '  <div class="grid grid-cols-2 gap-2">' +
        '    <button type="button" id="fc-btn-joingrp" class="py-2 px-2 bg-slate-50 hover:bg-pink-50 border border-slate-200 rounded-xl text-[11px] font-bold text-slate-700 cursor-pointer">👥 গ্রুপে যুক্ত হোন (Join Group)</button>' +
        '    <button type="button" id="fc-btn-creategrp" class="py-2 px-2 bg-slate-50 hover:bg-pink-50 border border-slate-200 rounded-xl text-[11px] font-bold text-slate-700 cursor-pointer">➕ নতুন গ্রুপ তৈরি করুন (Create Group)</button>' +
        '  </div>' +
        '</div>' +

        '<div class="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs space-y-2.5">' +
        '  <p class="font-extrabold text-xs text-pink-600">💬 পার্সোনাল চ্যাট (Personal Chat)</p>' +
        '  <p class="text-[11px] font-bold text-slate-600">🔔 ইনবক্স ও ফ্রেন্ড রিকোয়েস্ট (Inbox & Requests)</p>' +
        '  <div class="grid grid-cols-2 gap-2">' +
        '    <div id="fc-card-req" class="p-2.5 bg-slate-50 hover:bg-pink-50 border border-slate-200 rounded-xl cursor-pointer">' +
        '      <p id="fc-req-lbl" class="font-bold text-[11px] text-slate-800">🔔 ফ্রেন্ড রিকোয়েস্ট [ 0 ]</p>' +
        '      <p class="text-[10px] text-slate-400 mt-0.5">রিকোয়েস্ট ওপেন করুন • View Requests</p>' +
        '    </div>' +
        '    <div id="fc-card-frnd" class="p-2.5 bg-slate-50 hover:bg-pink-50 border border-slate-200 rounded-xl cursor-pointer">' +
        '      <p id="fc-frnd-lbl" class="font-bold text-[11px] text-slate-800">🤝 ফ্রেন্ডস (Friends) (0 জন)</p>' +
        '      <p class="text-[10px] text-slate-400 mt-0.5">বন্ধু তালিকা দেখুন • View Friend List</p>' +
        '    </div>' +
        '  </div>' +
        '  <p class="text-[10px] text-center text-slate-400 pt-1">যেকোনো বাটনে ক্লিক করে পপ-আপ উইন্ডো ওপেন করুন (Click to open popup window)</p>' +
        '</div>';

    home.insertBefore(ui, home.firstChild);
    if (home.lastElementChild) home.lastElementChild.classList.remove('hidden');

    const chk = document.getElementById('fc-hide-chk');
    const nIn = document.getElementById('fc-nick-in');
    chk.onchange = () => {
        nIn.disabled = chk.checked;
        if (chk.checked) { nIn.value = ''; nIn.placeholder = 'আপনার নাম হাইড করা আছে 🕵️'; }
        else { nIn.placeholder = 'নিকনেম দিন (না দিলেও সমস্যা নেই)'; }
    };

    document.getElementById('fc-start-btn').onclick = async () => {
        nickname = (chk.checked || !nIn.value.trim()) ? 'Anonymous' : nIn.value.trim();
        await startOpenChat();
    };

    document.getElementById('fc-btn-prof').onclick = () => document.getElementById('open-profile-btn')?.click();
    document.getElementById('fc-card-grp').onclick = () => document.getElementById('open-groups-btn')?.click();
    document.getElementById('fc-btn-popgrp').onclick = () => document.getElementById('open-groups-btn')?.click();
    document.getElementById('fc-btn-joingrp').onclick = () => document.getElementById('open-groups-btn')?.click();
    document.getElementById('fc-btn-creategrp').onclick = () => document.getElementById('open-groups-btn')?.click();
    document.getElementById('fc-card-req').onclick = () => document.getElementById('open-search-btn')?.click();
    document.getElementById('fc-card-frnd').onclick = () => document.getElementById('open-search-btn')?.click();

    function doSearch(q) {
        document.getElementById('open-search-btn')?.click();
        if (q) setTimeout(() => {
            const s = document.getElementById('search-user-input');
            const b = document.getElementById('run-user-search');
            if (s && b) { s.value = q; b.click(); }
        }, 150);
    }
    document.getElementById('fc-search-btn').onclick = () => doSearch(document.getElementById('fc-search-in').value.trim());
    document.getElementById('fc-search-in').onkeydown = (e) => { if (e.key === 'Enter') doSearch(e.target.value.trim()); };

    document.getElementById('fc-card-pers').onclick = () => {
        const chats = getStoredChats();
        const keys = Object.keys(chats);
        if (!keys.length) return alert('কোনো সেভ করা পার্সোনাল মেসেজ নেই।');
        openSavedChat(keys[keys.length - 1]);
    };

    document.getElementById('fc-btn-blocked').onclick = () => {
        const blocked = JSON.parse(localStorage.getItem('tf_blocked_users') || '[]');
        alert(blocked.length ? ('🚫 Blocked Users:\n' + blocked.join(', ')) : '✅ আপনার ব্লক লিস্টে কেউ নেই।');
    };

    setTimeout(async () => {
        if (!currentUser) return;
        const { data: prof } = await supabaseClient.from('profiles').select('nickname, username, avatar_url').eq('user_id', currentUser.id).maybeSingle();
        if (prof) {
            document.getElementById('fc-name').innerText = prof.nickname || 'Anonymous';
            document.getElementById('fc-sub').innerText = prof.username ? ('@' + prof.username) : ('You: ' + (prof.nickname || 'Anonymous'));
            if (prof.avatar_url) document.getElementById('fc-avatar').outerHTML = '<img src="' + prof.avatar_url + '" class="w-11 h-11 rounded-full object-cover border border-pink-400">';
        }
        const { data: reqs } = await supabaseClient.from('user_friends').select('id').eq('friend_id', currentUser.id);
        const { data: sent } = await supabaseClient.from('user_friends').select('friend_id').eq('user_id', currentUser.id);
        document.getElementById('fc-req-lbl').innerText = '🔔 ফ্রেন্ড রিকোয়েস্ট [ ' + (reqs ? reqs.length : 0) + ' ]';
        document.getElementById('fc-frnd-lbl').innerText = '🤝 ফ্রেন্ডস (Friends) (' + (sent ? sent.length : 0) + ' জন)';
    }, 900);
})();
// ফ্রেন্ড রিকোয়েস্ট Accept করার পর রিকোয়েস্ট লিস্ট থেকে বাদ দেওয়া এবং শুধু পেন্ডিং রিকোয়েস্ট সংখ্যা দেখানো
(function fixFriendRequestStateAndCounts() {
    async function getPendingRequestsAndFriends() {
        if (!currentUser) return { pendingIds: [], friendIds: [] };

        // যাদের রিকোয়েস্ট আমি Accept করেছি বা যাদের আমি Add করেছি (My Accepted Friends)
        const { data: myAdded } = await supabaseClient
            .from('user_friends')
            .select('friend_id')
            .eq('user_id', currentUser.id);
        const acceptedSet = new Set((myAdded || []).map(r => r.friend_id));

        // যারা আমাকে রিকোয়েস্ট পাঠিয়েছে
        const { data: incoming } = await supabaseClient
            .from('user_friends')
            .select('id, user_id')
            .eq('friend_id', currentUser.id);

        const pendingList = [];
        (incoming || []).forEach(r => {
            if (r.user_id !== currentUser.id) {
                if (acceptedSet.has(r.user_id)) {
                    // ইতিমধ্যে Accept হয়ে গেলে সেটি বন্ধু, পেন্ডিং রিকোয়েস্ট নয়
                } else {
                    pendingList.push(r);
                }
            }
        });

        return {
            pendingList,
            friendIds: Array.from(acceptedSet)
        };
    }

    // ১. ড্যাশবোর্ডে শুধু পেন্ডিং রিকোয়েস্ট সংখ্যা ও মোট বন্ধু সংখ্যা দেখানো
    async function refreshCleanCounts() {
        const { pendingList, friendIds } = await getPendingRequestsAndFriends();
        const reqLbl = document.getElementById('fc-req-lbl');
        const frndLbl = document.getElementById('fc-frnd-lbl');
        if (reqLbl) reqLbl.innerText = '🔔 ফ্রেন্ড রিকোয়েস্ট [ ' + pendingList.length + ' ]';
        if (frndLbl) frndLbl.innerText = '🤝 ফ্রেন্ডস (Friends) (' + friendIds.length + ' জন)';
    }

    // ২. ফ্রেন্ড রিকোয়েস্ট কার্ডে ক্লিক করলে শুধু Accept না হওয়া রিকোয়েস্টগুলো দেখানো
    const reqCard = document.getElementById('fc-card-req');
    if (reqCard) {
        reqCard.onclick = async function(e) {
            e.stopImmediatePropagation();
            const { pendingList } = await getPendingRequestsAndFriends();
            const modal = document.getElementById('social-hub-modal');
            const title = document.getElementById('social-modal-title');
            const body = document.getElementById('social-modal-body');
            if (!modal || !title || !body) return;

            title.innerText = '🔔 নতুন ফ্রেন্ড রিকোয়েস্ট (' + pendingList.length + ' টি)';
            if (pendingList.length === 0) {
                body.innerHTML = '<p class="text-center text-slate-400 py-4">কোনো নতুন ফ্রেন্ড রিকোয়েস্ট নেই</p>';
                modal.classList.remove('hidden');
                return;
            }

            const pIds = pendingList.map(r => r.user_id);
            const { data: profs } = await supabaseClient.from('profiles').select('user_id, nickname, username, avatar_url').in('user_id', pIds);
            const pMap = {};
            (profs || []).forEach(p => { pMap[p.user_id] = p; });

            body.innerHTML = pendingList.map(r => {
                const p = pMap[r.user_id] || { nickname: 'User #' + r.user_id.slice(0, 5), username: r.user_id.slice(0, 6) };
                const sName = (p.nickname || 'User').replace(/'/g, '');
                const av = p.avatar_url ? '<img src="' + p.avatar_url + '" class="w-8 h-8 rounded-full object-cover">' : '<div class="w-8 h-8 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center font-bold">👤</div>';
                return '<div id="req-row-' + r.user_id + '" class="p-2.5 bg-slate-50 rounded-xl border flex justify-between items-center gap-2">' +
                    '<div class="flex items-center gap-2">' + av + '<div><p class="font-bold text-slate-800">' + sName + '</p><p class="text-[10px] text-slate-400">@' + (p.username || r.user_id.slice(0, 6)) + '</p></div></div>' +
                    '<div class="flex gap-1">' +
                    '<button type="button" onclick="window._cleanAcceptFriend(\'' + r.user_id + '\', \'' + sName + '\')" class="px-2.5 py-1 bg-emerald-500 text-white rounded-lg font-bold text-[11px] cursor-pointer">Accept</button>' +
                    '<button type="button" onclick="window._cleanRejectFriend(' + r.id + ', \'' + r.user_id + '\')" class="px-2 py-1 bg-rose-100 text-rose-600 rounded-lg font-bold text-[11px] cursor-pointer">✕</button>' +
                    '</div></div>';
            }).join('');
            modal.classList.remove('hidden');
        };
    }

    // Accept করার সাথে সাথেই রিকোয়েস্ট থেকে মুছে ফেলা
    window._cleanAcceptFriend = async function(senderId, senderName) {
        await supabaseClient.from('user_friends').upsert({ user_id: currentUser.id, friend_id: senderId });
        const row = document.getElementById('req-row-' + senderId);
        if (row) row.remove();
        alert('✅ ' + senderName + ' এখন আপনার বন্ধু!');
        await refreshCleanCounts();
    };

    window._cleanRejectFriend = async function(rowId, senderId) {
        await supabaseClient.from('user_friends').delete().eq('id', rowId);
        const row = document.getElementById('req-row-' + senderId);
        if (row) row.remove();
        await refreshCleanCounts();
    };

    // ৩. ফ্রেন্ডস (Friends) কার্ডে ক্লিক করলে শুধু বন্ধুদের তালিকা দেখানো
    const frndCard = document.getElementById('fc-card-frnd');
    if (frndCard) {
        frndCard.onclick = async function(e) {
            e.stopImmediatePropagation();
            const { friendIds } = await getPendingRequestsAndFriends();
            const modal = document.getElementById('social-hub-modal');
            const title = document.getElementById('social-modal-title');
            const body = document.getElementById('social-modal-body');
            if (!modal || !title || !body) return;

            title.innerText = '🤝 আপনার বন্ধু তালিকা (' + friendIds.length + ' জন)';
            if (friendIds.length === 0) {
                body.innerHTML = '<p class="text-center text-slate-400 py-4">এখনো কোনো বন্ধু নেই</p>';
                modal.classList.remove('hidden');
                return;
            }

            const { data: profs } = await supabaseClient.from('profiles').select('user_id, nickname, username, avatar_url').in('user_id', friendIds);
            const pMap = {};
            (profs || []).forEach(p => { pMap[p.user_id] = p; });

            body.innerHTML = friendIds.map(fId => {
                const p = pMap[fId] || { nickname: 'Friend #' + fId.slice(0, 5), username: fId.slice(0, 6) };
                const sName = (p.nickname || 'Friend').replace(/'/g, '');
                const av = p.avatar_url ? '<img src="' + p.avatar_url + '" class="w-8 h-8 rounded-full object-cover">' : '<div class="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">👤</div>';
                return '<div class="p-2.5 bg-slate-50 rounded-xl border flex justify-between items-center gap-2">' +
                    '<div class="flex items-center gap-2">' + av + '<div><p class="font-bold text-slate-800">' + sName + '</p><p class="text-[10px] text-slate-400">@' + (p.username || fId.slice(0, 6)) + '</p></div></div>' +
                    '<button type="button" onclick="document.getElementById(\'social-hub-modal\').classList.add(\'hidden\'); window._startDirectChat(\'' + fId + '\', \'' + sName + '\')" class="px-3 py-1 bg-pink-500 text-white rounded-lg font-bold text-[11px] cursor-pointer">Message</button>' +
                    '</div>';
            }).join('');
            modal.classList.remove('hidden');
        };
    }

    setTimeout(refreshCleanCounts, 1100);
})();
// ফ্রেন্ড রিকোয়েস্ট Accept করার পর স্থায়ীভাবে রিকোয়েস্ট ও নোটিফিকেশন থেকে সরিয়ে ফেলা
(function strictFriendRequestCleaner() {
    async function syncStrictFriendState() {
        if (!currentUser) return { pending: [], friends: [] };

        // আমার অ্যাড করা বা Accept করা বন্ধুদের তালিকা
        const { data: myRows } = await supabaseClient
            .from('user_friends')
            .select('friend_id')
            .eq('user_id', currentUser.id);
        const myFriendSet = new Set((myRows || []).map(r => r.friend_id));

        // অন্যরা আমাকে যে রিকোয়েস্ট পাঠিয়েছে
        const { data: incomingRows } = await supabaseClient
            .from('user_friends')
            .select('id, user_id')
            .eq('friend_id', currentUser.id);

        const realPending = [];
        for (const r of (incomingRows || [])) {
            if (r.user_id === currentUser.id) continue;
            if (myFriendSet.has(r.user_id)) {
                // ইতিমধ্যে বন্ধু হয়ে গেলে ইনকামিং রিকোয়েস্ট সারিটি মুছে ফেলা যাতে আর কখনো নোটিফিকেশন না দেখায়
                await supabaseClient.from('user_friends').delete().eq('id', r.id);
            } else {
                realPending.push(r);
            }
        }

        const reqLbl = document.getElementById('fc-req-lbl');
        const frndLbl = document.getElementById('fc-frnd-lbl');
        if (reqLbl) reqLbl.innerText = '🔔 ফ্রেন্ড রিকোয়েস্ট [ ' + realPending.length + ' ]';
        if (frndLbl) frndLbl.innerText = '🤝 ফ্রেন্ডস (Friends) (' + myFriendSet.size + ' জন)';

        return { pending: realPending, friends: Array.from(myFriendSet) };
    }

    // পেজ লোড হওয়ার পর ইউজার তৈরি হলেই সাথে সাথে সংখ্যা আপডেট করা
    const checkUserInterval = setInterval(async () => {
        if (currentUser) {
            clearInterval(checkUserInterval);
            await syncStrictFriendState();
        }
    }, 500);

    // Accept বাটনে চাপ দিলে রিকোয়েস্ট মুছে বন্ধু হিসেবে সেভ করা
    window._cleanAcceptFriend = async function(senderId, senderName) {
        await supabaseClient.from('user_friends').upsert({ user_id: currentUser.id, friend_id: senderId });
        await supabaseClient.from('user_friends').delete().eq('user_id', senderId).eq('friend_id', currentUser.id);
        const row = document.getElementById('req-row-' + senderId);
        if (row) row.remove();
        alert('✅ ' + senderName + ' এখন আপনার বন্ধু!');
        await syncStrictFriendState();
    };
})();
// ফ্রেন্ড লিস্টে প্রতিটি বন্ধুর পাশে Unfriend বাটন যুক্ত করা
(function addUnfriendOptionToFriendsList() {
    window._unfriendUser = async function(friendId, friendName) {
        if (!confirm('আপনি কি নিশ্চিতভাবে ' + friendName + '-কে Unfriend করতে চান?')) return;
        if (!currentUser) return;

        await supabaseClient.from('user_friends').delete().eq('user_id', currentUser.id).eq('friend_id', friendId);
        await supabaseClient.from('user_friends').delete().eq('user_id', friendId).eq('friend_id', currentUser.id);

        const row = document.getElementById('friend-row-' + friendId);
        if (row) row.remove();

        const { data: myRows } = await supabaseClient.from('user_friends').select('friend_id').eq('user_id', currentUser.id);
        const count = myRows ? myRows.length : 0;
        const frndLbl = document.getElementById('fc-frnd-lbl');
        if (frndLbl) frndLbl.innerText = '🤝 ফ্রেন্ডস (Friends) (' + count + ' জন)';

        const titleEl = document.getElementById('social-modal-title');
        if (titleEl) titleEl.innerText = '🤝 আপনার বন্ধু তালিকা (' + count + ' জন)';

        alert('✅ ' + friendName + '-কে Unfriend করা হয়েছে।');
    };

    const frndCard = document.getElementById('fc-card-frnd');
    if (!frndCard) return;

    frndCard.onclick = async function(e) {
        e.stopImmediatePropagation();
        if (!currentUser) return;

        const { data: myRows } = await supabaseClient.from('user_friends').select('friend_id').eq('user_id', currentUser.id);
        const friendIds = (myRows || []).map(r => r.friend_id).filter(id => id !== currentUser.id);

        const modal = document.getElementById('social-hub-modal');
        const title = document.getElementById('social-modal-title');
        const body = document.getElementById('social-modal-body');
        if (!modal || !title || !body) return;

        title.innerText = '🤝 আপনার বন্ধু তালিকা (' + friendIds.length + ' জন)';
        if (friendIds.length === 0) {
            body.innerHTML = '<p class="text-center text-slate-400 py-4">এখনো কোনো বন্ধু নেই</p>';
            modal.classList.remove('hidden');
            return;
        }

        const { data: profs } = await supabaseClient.from('profiles').select('user_id, nickname, username, avatar_url').in('user_id', friendIds);
        const pMap = {};
        (profs || []).forEach(p => { pMap[p.user_id] = p; });

        body.innerHTML = friendIds.map(fId => {
            const p = pMap[fId] || { nickname: 'Friend #' + fId.slice(0, 5), username: fId.slice(0, 6) };
            const sName = (p.nickname || 'Friend').replace(/'/g, '');
            const av = p.avatar_url
                ? '<img src="' + p.avatar_url + '" class="w-8 h-8 rounded-full object-cover">'
                : '<div class="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">👤</div>';

            return '<div id="friend-row-' + fId + '" class="p-2.5 bg-slate-50 rounded-xl border flex justify-between items-center gap-2">' +
                '<div class="flex items-center gap-2 overflow-hidden">' + av +
                '<div class="overflow-hidden"><p class="font-bold text-slate-800 truncate">' + sName + '</p><p class="text-[10px] text-slate-400 truncate">@' + (p.username || fId.slice(0, 6)) + '</p></div></div>' +
                '<div class="flex gap-1.5 shrink-0">' +
                '<button type="button" onclick="document.getElementById(\'social-hub-modal\').classList.add(\'hidden\'); window._startDirectChat(\'' + fId + '\', \'' + sName + '\')" class="px-2.5 py-1 bg-pink-500 hover:bg-pink-600 text-white rounded-lg font-bold text-[11px] cursor-pointer">Message</button>' +
                '<button type="button" onclick="window._unfriendUser(\'' + fId + '\', \'' + sName + '\')" class="px-2 py-1 bg-rose-100 hover:bg-rose-200 text-rose-600 border border-rose-200 rounded-lg font-bold text-[11px] cursor-pointer">Unfriend</button>' +
                '</div></div>';
        }).join('');

        modal.classList.remove('hidden');
    };
})();
// স্থায়ী Friend Request (status='pending') ও Accepted Friend (status='accepted') সিস্টেম
(function setupProperFriendStatusSystem() {
    // ১. নতুন রিকোয়েস্ট পাঠালে status = 'pending' হিসেবে সেভ করা
    window._addFriendById = async function(fId) {
        if (!currentUser || fId === currentUser.id) return;

        // আগে থেকেই বন্ধু বা পেন্ডিং রিকোয়েস্ট আছে কি না চেক করা
        const { data: existing } = await supabaseClient
            .from('user_friends')
            .select('id, status')
            .or('and(user_id.eq.' + currentUser.id + ',friend_id.eq.' + fId + '),and(user_id.eq.' + fId + ',friend_id.eq.' + currentUser.id + ')');

        if (existing && existing.length > 0) {
            const isAccepted = existing.some(r => r.status === 'accepted');
            alert(isAccepted ? '✅ আপনারা ইতিমধ্যেই বন্ধু!' : '⏳ ইতিমধ্যেই ফ্রেন্ড রিকোয়েস্ট পাঠানো আছে!');
            return;
        }

        await supabaseClient.from('user_friends').insert({
            user_id: currentUser.id,
            friend_id: fId,
            status: 'pending'
        });
        alert('📨 ফ্রেন্ড রিকোয়েস্ট পাঠানো হয়েছে!');
    };

    // ২. শুধুমাত্র status = 'pending' রিকোয়েস্ট ও status = 'accepted' বন্ধু আলাদা করে আনা
    async function fetchStrictStatusLists() {
        if (!currentUser) return { pendingReqs: [], friendIds: [] };

        // ক) পেন্ডিং রিকোয়েস্ট (যেগুলো আমাকে পাঠানো হয়েছে এবং এখনো pending আছে)
        const { data: pendingRows } = await supabaseClient
            .from('user_friends')
            .select('id, user_id')
            .eq('friend_id', currentUser.id)
            .eq('status', 'pending');

        // খ) স্থায়ী বন্ধু (যাদের status = 'accepted')
        const { data: acceptedRows } = await supabaseClient
            .from('user_friends')
            .select('user_id, friend_id')
            .eq('status', 'accepted')
            .or('user_id.eq.' + currentUser.id + ',friend_id.eq.' + currentUser.id);

        const friendSet = new Set();
        (acceptedRows || []).forEach(r => {
            const otherId = (r.user_id === currentUser.id) ? r.friend_id : r.user_id;
            if (otherId && otherId !== currentUser.id) friendSet.add(otherId);
        });

        // ইতিমধ্যে বন্ধু হয়ে গেলে কোনো পুরনো pending রো থাকলে মুছে ফেলা
        const cleanPending = [];
        for (const req of (pendingRows || [])) {
            if (friendSet.has(req.user_id)) {
                await supabaseClient.from('user_friends').delete().eq('id', req.id);
            } else {
                cleanPending.push(req);
            }
        }

        const reqLbl = document.getElementById('fc-req-lbl');
        const frndLbl = document.getElementById('fc-frnd-lbl');
        if (reqLbl) reqLbl.innerText = '🔔 ফ্রেন্ড রিকোয়েস্ট [ ' + cleanPending.length + ' ]';
        if (frndLbl) frndLbl.innerText = '🤝 ফ্রেন্ডস (Friends) (' + friendSet.size + ' জন)';

        return { pendingReqs: cleanPending, friendIds: Array.from(friendSet) };
    }

    // ৩. রিকোয়েস্ট Accept করলে status = 'accepted' আপডেট করা (ফলে রিকোয়েস্ট আর থাকবে না)
    window._cleanAcceptFriend = async function(senderId, senderName) {
        if (!currentUser) return;
        await supabaseClient
            .from('user_friends')
            .update({ status: 'accepted' })
            .eq('user_id', senderId)
            .eq('friend_id', currentUser.id);

        // অতিরিক্ত কোনো ডুপ্লিকেট pending রো থাকলে মুছে ফেলা
        await supabaseClient
            .from('user_friends')
            .delete()
            .eq('user_id', currentUser.id)
            .eq('friend_id', senderId)
            .eq('status', 'pending');

        const row = document.getElementById('req-row-' + senderId);
        if (row) row.remove();
        alert('✅ ' + senderName + ' এখন আপনার স্থায়ী বন্ধু!');
        await fetchStrictStatusLists();
    };

    // ৪. রিকোয়েস্ট Reject করলে শুধু pending রো ডিলিট করা (বন্ধু হলে ডিলিট করবে না)
    window._cleanRejectFriend = async function(rowId, senderId) {
        await supabaseClient.from('user_friends').delete().eq('id', rowId).eq('status', 'pending');
        const row = document.getElementById('req-row-' + senderId);
        if (row) row.remove();
        await fetchStrictStatusLists();
    };

    // ৫. ফ্রেন্ড রিকোয়েস্ট কার্ড ক্লিক করলে শুধু pending রিকোয়েস্ট দেখানো
    const reqCard = document.getElementById('fc-card-req');
    if (reqCard) {
        reqCard.onclick = async function(e) {
            e.stopImmediatePropagation();
            const { pendingReqs } = await fetchStrictStatusLists();
            const modal = document.getElementById('social-hub-modal');
            const title = document.getElementById('social-modal-title');
            const body = document.getElementById('social-modal-body');
            if (!modal || !title || !body) return;

            title.innerText = '🔔 নতুন ফ্রেন্ড রিকোয়েস্ট (' + pendingReqs.length + ' টি)';
            if (pendingReqs.length === 0) {
                body.innerHTML = '<p class="text-center text-slate-400 py-4">কোনো নতুন ফ্রেন্ড রিকোয়েস্ট নেই</p>';
                modal.classList.remove('hidden');
                return;
            }

            const ids = pendingReqs.map(r => r.user_id);
            const { data: profs } = await supabaseClient.from('profiles').select('user_id, nickname, username, avatar_url').in('user_id', ids);
            const pMap = {};
            (profs || []).forEach(p => { pMap[p.user_id] = p; });

            body.innerHTML = pendingReqs.map(r => {
                const p = pMap[r.user_id] || { nickname: 'User #' + r.user_id.slice(0, 5), username: r.user_id.slice(0, 6) };
                const sName = (p.nickname || 'User').replace(/'/g, '');
                const av = p.avatar_url ? '<img src="' + p.avatar_url + '" class="w-8 h-8 rounded-full object-cover">' : '<div class="w-8 h-8 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center font-bold">👤</div>';
                return '<div id="req-row-' + r.user_id + '" class="p-2.5 bg-slate-50 rounded-xl border flex justify-between items-center gap-2">' +
                    '<div class="flex items-center gap-2">' + av + '<div><p class="font-bold text-slate-800">' + sName + '</p><p class="text-[10px] text-slate-400">@' + (p.username || r.user_id.slice(0, 6)) + '</p></div></div>' +
                    '<div class="flex gap-1">' +
                    '<button type="button" onclick="window._cleanAcceptFriend(\'' + r.user_id + '\', \'' + sName + '\')" class="px-2.5 py-1 bg-emerald-500 text-white rounded-lg font-bold text-[11px] cursor-pointer">Accept</button>' +
                    '<button type="button" onclick="window._cleanRejectFriend(' + r.id + ', \'' + r.user_id + '\')" class="px-2 py-1 bg-rose-100 text-rose-600 rounded-lg font-bold text-[11px] cursor-pointer">✕</button>' +
                    '</div></div>';
            }).join('');
            modal.classList.remove('hidden');
        };
    }

    // ৬. ফ্রেন্ডস কার্ড ক্লিক করলে শুধু accepted বন্ধু দেখানো
    const frndCard = document.getElementById('fc-card-frnd');
    if (frndCard) {
        frndCard.onclick = async function(e) {
            e.stopImmediatePropagation();
            const { friendIds } = await fetchStrictStatusLists();
            const modal = document.getElementById('social-hub-modal');
            const title = document.getElementById('social-modal-title');
            const body = document.getElementById('social-modal-body');
            if (!modal || !title || !body) return;

            title.innerText = '🤝 আপনার বন্ধু তালিকা (' + friendIds.length + ' জন)';
            if (friendIds.length === 0) {
                body.innerHTML = '<p class="text-center text-slate-400 py-4">এখনো কোনো বন্ধু নেই</p>';
                modal.classList.remove('hidden');
                return;
            }

            const { data: profs } = await supabaseClient.from('profiles').select('user_id, nickname, username, avatar_url').in('user_id', friendIds);
            const pMap = {};
            (profs || []).forEach(p => { pMap[p.user_id] = p; });

            body.innerHTML = friendIds.map(fId => {
                const p = pMap[fId] || { nickname: 'Friend #' + fId.slice(0, 5), username: fId.slice(0, 6) };
                const sName = (p.nickname || 'Friend').replace(/'/g, '');
                const av = p.avatar_url ? '<img src="' + p.avatar_url + '" class="w-8 h-8 rounded-full object-cover">' : '<div class="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">👤</div>';
                return '<div id="friend-row-' + fId + '" class="p-2.5 bg-slate-50 rounded-xl border flex justify-between items-center gap-2">' +
                    '<div class="flex items-center gap-2 overflow-hidden">' + av +
                    '<div class="overflow-hidden"><p class="font-bold text-slate-800 truncate">' + sName + '</p><p class="text-[10px] text-slate-400 truncate">@' + (p.username || fId.slice(0, 6)) + '</p></div></div>' +
                    '<div class="flex gap-1.5 shrink-0">' +
                    '<button type="button" onclick="document.getElementById(\'social-hub-modal\').classList.add(\'hidden\'); window._startDirectChat(\'' + fId + '\', \'' + sName + '\')" class="px-2.5 py-1 bg-pink-500 text-white rounded-lg font-bold text-[11px] cursor-pointer">Message</button>' +
                    '<button type="button" onclick="window._unfriendUser(\'' + fId + '\', \'' + sName + '\')" class="px-2 py-1 bg-rose-100 text-rose-600 border border-rose-200 rounded-lg font-bold text-[11px] cursor-pointer">Unfriend</button>' +
                    '</div></div>';
            }).join('');
            modal.classList.remove('hidden');
        };
    }

    const waitAuth = setInterval(async () => {
        if (currentUser) {
            clearInterval(waitAuth);
            await fetchStrictStatusLists();
        }
    }, 500);
})();
