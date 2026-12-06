/* ==========================================================================
   A GARDEN OF LOVE — PERSONAL CONFIGURATION
   ========================================================================== */

window.GARDEN_CONFIG = {

  /* ---------- 1. NAMES & TERMS OF AFFECTION ------------------------------- */
  herName: 'Babyyyyy',
  nicknames: ['Babyyyyy', 'runchiiii', 'simuuu'],
  signOff: 'Prabesh Don, always. ♡',

  /* ---------- 2. THE OPENING MESSAGE ------------------------------------- */
  opening: {
    greeting: 'To my Babyyyyy,',
    lines: [
      'I tried making something for you.',
      'Well, actually, a small bouquet.',
      'Every flower has something I wish I could tell you a thousand times.',
      'Aau dekhauxu. ♡'
    ],
    button: 'Enter my little garden ♡'
  },

  /* ---------- 3. GARDEN TEXTS ------------------------------------------- */
  texts: {
    counterSuffix: 'little reminders of runchiiii',
    bloomToday: n => n === 1
      ? 'You’ve made 1 flower bloom today.'
      : 'You’ve made ' + n + ' flowers bloom today.',
    bloomNone: 'Tap any flower. Each one is waiting for you.',
    bloomAll: 'Every single flower is in bloom. ♡',
    surpriseButton: 'Surprise me with a flower ♡',
    letterButton: 'Read my letter again ♡',
    rediscover: 'Rediscover the garden',
    rediscoverTitle: 'Start the garden over?',
    rediscoverBody: 'Every flower will go back to sleep and your progress on this device will be cleared. You can always bloom them all again.',
    rediscoverYes: 'Yes, rediscover',
    rediscoverNo: 'Keep my flowers',
    hint: 'Tap a flower ♡',
    noteKicker: (n, total) => 'Little reminder ' + n + ' of ' + total,
    secretKicker: 'A little secret',
    resetDone: 'The garden is sleeping again. Come wake it up. ♡',
    whisperHeart: 'Psst… I tucked something small and golden into the ribbon.'
  },

  /* ---------- 4. THE HIDDEN HEART ---------------------------------------- */
  hiddenHeart: {
    title: 'Yayyyy You found it ♡',
    note: 'Mero runchiiii le bhetayooo yayyyy and of course you did. You always notice the small, sweet things that nobody else sees afai sanga matra kura rakhera ma sanga kura lukaye pani. Whatever else is in this garden, this one was never a flower. It was always just my heart, tied up in a ribbon, waiting for you to find it. I love youuu sooo much even more than words could ever describe mero babyyyy'
  },

  /* ---------- 5. THE FINALE ---------------------------------------------- */
  finale: {
    intro: [
      'Well, Babyyyyy…',
      'You just discovered {count} little reminders of how much I love you.',
      'But even an entire garden couldn’t possibly hold everything I feel for you.'
    ],
    openButton: 'Read my letter ♡',
    closeButton: 'Back to my garden',
    letterTitle: 'For you, always',
    letter: [
      'Runchiiii,',

      'I don\'t even know where to start. I\'ve been wanting to write something for you, but every time I try, I end up thinking about a hundred different things I want to tell you.',

      'First of all, thank you for being in my life. Seriously. I don\'t think I tell you enough how happy I am to have you. You make even the most random days feel special. Sometimes it\'s just one message from you, one silly thing you say, or a little moment we share, and suddenly my whole mood changes. I hope you know how much those little things mean to me.',

      'And babyy, please don\'t be so hard on yourself. I wish you could see yourself the way I see you. I know you have days when you don\'t feel pretty or when you start overthinking every little thing, but I hope you never forget that you\'re so beautiful to me. Not just when you\'re dressed up or smiling for pictures. Even when you\'re sleepy, annoyed, quiet, messy-haired or being your usual dramatic self. I love those versions of you too. Especially those.',

      'I know I\'m not always the best at expressing things. Sometimes I get busy, sometimes I don\'t know what to say, and sometimes I mess up without realising how it makes you feel. But please never think that means you matter any less to me. I\'m still learning, and I genuinely want to become someone who makes you feel loved, understood and appreciated. I don\'t want you to feel like you have to ask for the bare minimum from me.',

      'I want to be there for your little achievements, your biggest dreams, your random rants, your bad days and all the stories you probably think are too unimportant to tell anyone. Tell me everything, okii? Even the smallest, most random things. I want to know them.',

      'And I hope we get to make so many more memories together. More dates, more pictures, more stupid jokes, more late-night conversations, more places to visit and more moments where we forget to check the time. I want us to look back one day and laugh at how silly we used to be.',

      'Ma xu ni, babyy. On the days when you\'re happy, I\'ll be happy with you. On the days when things get difficult, you don\'t have to pretend everything is okay around me. I want you to be able to be yourself with me, always.',

      'I made this little garden for you because I wanted to give you something that you could open whenever you miss me. It\'s not much, but every little part of it was made with you in mind. And honestly, if I could, I\'d keep adding flowers until there were enough to tell you everything I feel for you.',

      'One last thing though... after reading all this, I think I deserve a little follow back too, don\'t you think? 😭😂 Don\'t make me standing there like a stranger, 		babyyyyy. Follow me backkk pleaseeeeeeee. ♡',

      'Ma timilai dherai dherai bhanda ni ekdamaiiiii dherai maya garxu, mero runchiii.'
    ],
    closing: 'With all love,',
    signature: 'Prabesh Jung KC. ♡'
  },

  /* ---------- 6. MUSIC & SOUND ------------------------------------------- */
  audio: {
    /* NOTE: the music player below ("playlist") now plays all the songs.
       musicUrl is only used as an old fallback if the playlist is empty. */
    musicUrl: 'love_song.mp3',
    musicVolume: 0.5,
    effectsVolume: 0.35
  },

  /* ---------- 6b. THE MUSIC PLAYER --------------------------------------- */
  player: {
    title: 'Choose a song while you read ♡',
    volume: 1
  },

  /* Nine-song playlist */
  playlist: [
    { title: "Can't Help Falling in Love", artist: 'Elvis Presley', src: 'love_song.mp3', cover: '' },
    { title: "I Wanna Be Yours", artist: 'Arctic Monkeys', src: 'love_song1.mp3', cover: '' },
    { title: "Luther", artist: 'Kendrick Lamar & SZA', src: 'love_song2.mp3', cover: '' },
    { title: "Dandelions", artist: 'Ruth B', src: 'love_song3.mp3', cover: '' },
    { title: "Until I Found You", artist: 'Stephen Sanchez', src: 'love_song4.mp3', cover: '' },
    { title: "Love Story", artist: 'Taylor Swift', src: 'love_song5.mp3', cover: '' },
    { title: "Lover", artist: 'Taylor Swift', src: 'love_song6.mp3', cover: '' },
    { title: "Syndicate", artist: 'Bipul Chettri', src: 'love_song7.mp3', cover: '' },
    { title: "Najeek", artist: 'Bartika Eam Rai', src: 'love_song8.mp3', cover: '' }
  ],

  /* ---------- 7. THE FLOWERS: NAMES & LOVE NOTES (66) --------------------- */
  flowers: [
    {
      id: 'rose-red',
      name: 'Red Rose',
      note: 'I could give you a thousand red roses, but I think I would still end up saying the same thing: I love you, Babyyyyy. Dherai maya garxu timilai. ❤️'
    },
    {
      id: 'rose-pink',
      name: 'Pink Rose',
      note: 'I wish timile afulai mero aakhabata ekchoti herna pauthiyau. Maybe then you would understand why I find you so beautiful, even on the days you don’t feel pretty.'
    },
    {
      id: 'rose-white',
      name: 'White Rose',
      note: 'I don’t need every day to be exciting. A normal day, a little conversation with you, and knowing you’re okay is enough for me. Timi bhaye pugchha malai babyy.'
    },
    {
      id: 'rose-lavender',
      name: 'Lavender Rose',
      note: 'You never have to be like anyone else to be special to me. Malai timi nai man parxa, exactly the way you are.'
    },
    {
      id: 'rose-yellow',
      name: 'Yellow Rose',
      note: 'You’re not just my girlfriend, you’re also the person I want to tell the most random things to. Best friend pani, maya pani. What more could I ask for haina ra haha?'
    },
    {
      id: 'peony',
      name: 'Peony',
      note: 'Your smile has soooooo much amount of power over me. I can be doing absolutely anything and suddenly remember it. Ani hera, feri aafai hasna thalxu.'
    },
    {
      id: 'tulip',
      name: 'Tulip',
      note: 'You don’t have to do anything special to make me happy. Sometimes one happy little message from you is enough to fix my whole mood.'
    },
    {
      id: 'sunflower',
      name: 'Sunflower',
      note: '“जहाँ माया हुन्छ, त्यहाँ उज्यालो हुन्छ।” And somehow, you bring that light into even my most ordinary days.'
    },
    {
      id: 'gerbera',
      name: 'Gerbera Daisy',
      note: 'I hope you laugh a lot today. That proper laugh where you forget everything for a moment. I wish I could hear it right now, honestly.'
    },
    {
      id: 'daisy',
      name: 'White Daisy',
      note: 'Please don’t ever lose that soft heart of yours. I know the world isn’t always kind, but I hope you never stop being the caring girl I fell for.'
    },
    {
      id: 'lily-pink',
      name: 'Pink Lily',
      note: 'Babyyy, I could listen to you talk about the most random things and still never get bored. Even your little complaints are cute to me but you do all of these very rarely. 😔 😭'
    },
    {
      id: 'lily-white',
      name: 'White Lily',
      note: 'On the days you look in the mirror and find a hundred things you dislike, I wish you could borrow my eyes. You would see the girl I fell in love with and how much i adore my runchii.'
    },
    {
      id: 'stargazer',
      name: 'Stargazer Lily',
      note: 'Whatever you dream of, I want to hear about it. Even the dreams you think are too big. Timro sapana timro matra haina, I want to cheer for them too.'
    },
    {
      id: 'orchid-phalaenopsis',
      name: 'Phalaenopsis Orchid',
      note: 'You look beautiful dressed up, but you know what? I love the sleepy, messy-hair, no-makeup version of you just as much. Maybe even a little more.'
    },
    {
      id: 'orchid-cattleya',
      name: 'Cattleya Orchid',
      note: 'I love all your versions. The talkative one, the quiet one, the stubborn one, the sleepy one, and the one who gets annoyed at me for no reason. All of them.'
    },
    {
      id: 'hydrangea',
      name: 'Hydrangea',
      note: 'You feel things deeply, and that is okay. You don’t have to hide your feelings from me or pretend you’re fine. मनमा लागेको कुरा मलाई भन है.'
    },
    {
      id: 'carnation',
      name: 'Carnation',
      note: 'I notice the little things you do, even when you think nobody does. Your efforts matter, your feelings matter, and you matter to me. Dherai.'
    },
    {
      id: 'ranunculus',
      name: 'Ranunculus',
      note: 'Sometimes I think it’s the smallest things that make me love you more. Your random stories, your expressions, the way you say certain words. I collect these little things in my heart.'
    },
    {
      id: 'dahlia',
      name: 'Dahlia',
      note: 'I know you have days when things feel difficult. But look at you, still trying. I’m proud of you, Babyyyyy. Aafno mehenat lai kahile sano nasamjhinu you have me supportting you for the rest of your life.'
    },
    {
      id: 'chrysanthemum',
      name: 'Chrysanthemum',
      note: 'One day I want us to look back at all these little moments and laugh about them. The silly arguments, the random calls, everything. I hope we have a lot of stories to tell.'
    },
    {
      id: 'anemone',
      name: 'Anemone',
      note: 'I love watching you get excited about something. You talk differently, your eyes light up, and for a moment the whole world seems to disappear. I could watch that forever.'
    },
    {
      id: 'camellia',
      name: 'Camellia',
      note: 'Khana khayau? Ghar pugyau? Sutyau? These might look like ordinary questions, but they’re some of my favourite ways of asking if you’re okay, Please narisauna huss maile question soddha kheri.'
    },
    {
      id: 'gardenia',
      name: 'Gardenia',
      note: 'You probably don’t realise how much happiness you bring into my life. Sometimes I’m just sitting there, remembering something you said, smiling like an idiot.'
    },
    {
      id: 'magnolia',
      name: 'Magnolia',
      note: 'I’m not in love with some imaginary perfect version of you. I love the real you. Even the stubbornness, the overthinking, and those little moods. Timi nai chainxa malai.'
    },
    {
      id: 'cherry-blossom',
      name: 'Cherry Blossom',
      note: 'If I could keep one thing forever, it would be those little moments when we forget about everything else and just enjoy being together. I wish time moved slower then.'
    },
    {
      id: 'lotus',
      name: 'Lotus',
      note: 'Even when life gets messy, I hope you never forget how capable you are. And when you feel like you can’t handle everything, remember you don’t have to do it alone. Ma xu ni.'
    },
    {
      id: 'forget-me-not',
      name: 'Forget-Me-Not',
      note: 'I don’t need a reminder to think about you. You somehow show up in the middle of your day, in random songs, random places, and the most unexpected thoughts.'
    },
    {
      id: 'bluebell',
      name: 'Bluebell',
      note: 'I have definitely reread our chats just to smile at them. Yes, I know that sounds silly. No, I’m not going to stop doing it.'
    },
    {
      id: 'lavender',
      name: 'Lavender',
      note: 'Aaja ali tired chhau bhane rest gara hai. You don’t have to achieve something every day. You deserve love even when all you do is sleep and do absolutely nothing.'
    },
    {
      id: 'iris',
      name: 'Iris',
      note: 'Sometimes I read your message and then read it again, not because I didn’t understand it, but because I like knowing it came from you.'
    },
    {
      id: 'poppy',
      name: 'Poppy',
      note: 'You make me want to be a better person, not because you ask me to, but because loving you makes me want to grow. I hope I make you feel that way too.'
    },
    {
      id: 'sweet-pea',
      name: 'Sweet Pea',
      note: 'I don’t really like saying goodbye to you. So let’s just call it “see you soon”, okay? फेरि भेटौँला, mero runchii.'
    },
    {
      id: 'freesia',
      name: 'Freesia',
      note: 'I probably say I love you a lot, but I hope you never get tired of hearing it. Because I don’t think I’ll ever get tired of saying it.'
    },
    {
      id: 'babys-breath',
      name: 'Baby’s Breath',
      note: 'It’s the little things about you for me. The way you care, the way you remember things, and even the smallest things you do without thinking. I notice more than you know.'
    },
    {
      id: 'foxglove',
      name: 'Foxglove',
      note: 'You are kind even when you don’t have to be. I hope people treat your heart gently, because it deserves that. And I hope I always do too.'
    },
    {
      id: 'delphinium',
      name: 'Delphinium',
      note: 'I imagine us in the future sometimes. Still teasing each other, still laughing at stupid jokes, still finding reasons to spend time together. That thought makes me smile.'
    },
    {
      id: 'cosmos',
      name: 'Cosmos',
      note: 'I’m proud of you, even on the days you aren’t proud of yourself. You’ve come further than you think, Babyyyyy. Keep going, one little step at a time.'
    },
    {
      id: 'zinnia',
      name: 'Zinnia',
      note: 'A little warning: I will continue annoying you, teasing you, and giving you so many kisses whenever I can. You signed up for this, madam. No refunds. 😭'
    },
    {
      id: 'calla-lily',
      name: 'Calla Lily',
      note: 'There are things about you that you probably never notice. The way you carry yourself, the way you smile, the way you make people feel comfortable. I notice them.'
    },
    {
      id: 'hibiscus',
      name: 'Hibiscus',
      note: 'That cheeky little smile of yours when you know you’re about to annoy me. I know exactly what you’re doing, and somehow I still fall for it every time.'
    },
    {
      id: 'plumeria',
      name: 'Plumeria',
      note: 'I don’t need anything from you when we meet. A little walk, something good to eat, a few pictures and you beside me. Sounds like a pretty perfect day.'
    },
    {
      id: 'wisteria',
      name: 'Wisteria',
      note: '“माया भनेको सँगै हिँड्ने वाचा हो।” I don’t expect us to have everything figured out. I just want us to keep choosing each other and growing together.'
    },
    {
      id: 'lilac',
      name: 'Lilac',
      note: 'Out of all the people I could have met, somehow I met you. I don’t know how lucky I got, but I’m genuinely glad our paths crossed.'
    },
    {
      id: 'primrose',
      name: 'Primrose',
      note: 'I want to love you on normal days too. Not just birthdays, anniversaries, or special occasions. Even on the boring days when nothing interesting happens.'
    },
    {
      id: 'pansy',
      name: 'Pansy',
      note: 'You can be completely yourself around me. You don’t have to pretend to be happy, hide your tears or find the right words. Just be my Babyyyyy.'
    },
    {
      id: 'violet',
      name: 'Violet',
      note: 'You don’t have to earn my love runchiiii by doing something special. You already have it. Aaja pani, bholi pani, saddai bhariiiiiiiii always.'
    },
    {
      id: 'snowdrop',
      name: 'Snowdrop',
      note: 'When you’re having a difficult day, I hope you remember that difficult days don’t last forever. Bistarai sabai thik hudai janxa, okay? I’m cheering for you.'
    },
    {
      id: 'marigold',
      name: 'Marigold',
      note: 'Here’s your daily reminder: you’re doing better than you think. And if you forget that, I’ll remind you again. I can be very stubborn too.'
    },
    {
      id: 'aster',
      name: 'Aster',
      note: 'Waiting for your call, waiting for your reply, waiting to see you again… somehow even waiting feels sweet when it’s for you.'
    },
    {
      id: 'larkspur',
      name: 'Larkspur',
      note: 'You are not too much, and you are never not enough. You don’t need to change yourself to deserve love. I hope you remember that.'
    },
    {
      id: 'bellflower',
      name: 'Bellflower',
      note: 'Even if you call me for just two minutes, I’ll be happy. I like being a small part of your busy day. Timro call aauda mero face ma smile aaihalxa.'
    },
    {
      id: 'buttercup',
      name: 'Buttercup',
      note: 'Please never lose that excitement you get over little things. It’s one of my favourite sides of you. Sano sano kura ma khusi hune timi, stay that way.'
    },
    {
      id: 'hellebore',
      name: 'Hellebore',
      note: 'I know love can’t magically fix every problem. But I can listen, stay, understand, and hold your hand through the difficult parts. That’s what I want to do.'
    },
    {
      id: 'protea',
      name: 'Protea',
      note: 'There’s only one you, and that’s exactly who I want. I don’t need a different girl, a perfect girl, or anyone else. Malai mero Babyyyyy nai chahinchha.'
    },
    {
      id: 'sweet-william',
      name: 'Sweet William',
      note: 'I want to be the person you can tell anything to. The good news, the bad news, the random gossip, even the things you think are too silly to share I want to hear them all.'
    },
    {
      id: 'alstroemeria',
      name: 'Alstroemeria',
      note: 'I hope you chase every dream you have. I’ll be right there cheering for you, even if you get tired of hearing me say how proud I am.'
    },
    {
      id: 'ranunculus-asiaticus',
      name: 'Persian Buttercup',
      note: 'Sometimes I look at your pictures for no reason at all. Then I end up smiling at my screen. I’m not even going to pretend I’m normal about you.'
    },
    {
      id: 'gloriosa',
      name: 'Gloriosa Lily',
      note: 'I wish you could see your own potential the way I see it. Don’t be afraid to try, to fail, or to start again. Ma timro side ma chhu.'
    },
    {
      id: 'scabiosa',
      name: 'Scabiosa',
      note: 'A song reminds me of you, a place reminds me of you, even the most random things remind me of you. You’ve somehow become part of my everyday life.'
    },
    {
      id: 'lisianthus',
      name: 'Lisianthus',
      note: 'I want you to feel comfortable telling me when something hurts. I may not always know the perfect thing to say, but I’ll always want to understand.'
    },
    {
      id: 'anemone-coronaria',
      name: 'Poppy Anemone',
      note: 'I fall for you in the smallest moments. When you’re concentrating, when you laugh at your own joke, or when you’re being completely silly. Especially then.'
    },
    {
      id: 'bleeding-heart',
      name: 'Bleeding Heart',
      note: '“तिमी मेरो मनको सबैभन्दा प्यारो मान्छे हौ।” Maybe it sounds simple, but that’s exactly how I feel. My heart has a very special place for you.'
    },
    {
      id: 'stock',
      name: 'Stock',
      note: 'I used to think home was just a place. Now sometimes it feels like a person I can talk to, laugh with, and miss even after saying goodbye. You know who.'
    },
    {
      id: 'yarrow',
      name: 'Yarrow',
      note: 'You have this way of making a bad day feel a little less bad. Even when you don’t realise it. Thank you for being that person in my life.'
    },
    {
      id: 'queen-annes-lace',
      name: 'Queen Anne’s Lace',
      note: 'Tell me all your plans, even the ones you haven’t told anyone else. I want to remember the little things you dream about and celebrate them when they happen.'
    },
    {
      id: 'celosia',
      name: 'Celosia',
      note: 'I’m not going to claim I’ll always get everything right. I’m still learning, still growing, and still figuring things out. But one thing I know: timilai maya garna chai kahile chhodne chhaina. ♡'
    }
  ]
};