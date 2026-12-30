/* The scenes on the homepage's destination cards (index.html, "Living destination cards"): after a destination's own
   photo, its card fades slowly through these four. Every one is AI-made (the line under the cards says so); they
   are made-up scenes with made-up people, not photos of the places. Credits: photo-credits.html.
   Each entry is [English, Hindi, Gujarati] place name; the pictures are images/scenes/<destination>-<1 to 4>-<width>.webp,
   in two widths so that a card gets one near its own size. */
(function () {
  'use strict';
  var PLACES = {
    rajasthan: [
      ['Hawa Mahal, Jaipur', 'हवा महल, जयपुर', 'હવા મહેલ, જયપુર'],
      ['Lake Pichola, Udaipur', 'पिछोला झील, उदयपुर', 'પિછોલા તળાવ, ઉદયપુર'],
      ['Mehrangarh, Jodhpur', 'मेहरानगढ़, जोधपुर', 'મેહરાનગઢ, જોધપુર'],
      ['Sam Dunes, Jaisalmer', 'सम के धोरे, जैसलमेर', 'સમના ઢૂવા, જેસલમેર']
    ],
    himachal: [
      ['The Ridge, Shimla', 'द रिज, शिमला', 'ધ રિજ, શિમલા'],
      ['Solang Valley, Manali', 'सोलंग घाटी, मनाली', 'સોલંગ ખીણ, મનાલી'],
      ['Dharamshala', 'धर्मशाला', 'ધર્મશાલા'],
      ['Parvati Valley, Kasol', 'पार्वती घाटी, कसोल', 'પાર્વતી ખીણ, કસોલ']
    ],
    kashmir: [
      ['Srinagar', 'श्रीनगर', 'શ્રીનગર'],
      ['Pahalgam', 'पहलगाम', 'પહલગામ'],
      ['Gulmarg', 'गुलमर्ग', 'ગુલમર્ગ'],
      ['Sonamarg', 'सोनमर्ग', 'સોનમર્ગ']
    ],
    kerala: [
      ['Munnar', 'मुन्नार', 'મુન્નાર'],
      ['Alleppey', 'अलेप्पी', 'અલપ્પુઝા'],
      ['Periyar Lake, Thekkady', 'पेरियार झील, थेक्कडी', 'પેરિયાર તળાવ, થેક્કડી'],
      ['Fort Kochi', 'फोर्ट कोच्चि', 'ફોર્ટ કોચી']
    ],
    goa: [
      ['Palolem Beach', 'पालोलेम बीच', 'પાલોલેમ બીચ'],
      ['Old Goa', 'पुराना गोवा', 'જૂનું ગોવા'],
      ['Dudhsagar Falls', 'दूधसागर जलप्रपात', 'દૂધસાગર ધોધ'],
      ['Fort Aguada', 'अगुआड़ा किला', 'અગુઆડા કિલ્લો']
    ],
    lakshadweep: [
      ['Agatti Lagoon', 'अगत्ती लैगून', 'અગત્તી લગૂન'],
      ['Bangaram', 'बंगारम', 'બંગારમ'],
      ['Lagoons & reefs', 'लैगून और मूंगा-चट्टानें', 'લગૂન અને પરવાળાના ખડકો'],
      ['Agatti', 'अगत्ती', 'અગત્તી']
    ],
    ooty: [
      ['Nilgiri Toy Train', 'नीलगिरि टॉय ट्रेन', 'નીલગિરિ ટૉય ટ્રેન'],
      ['Botanical Garden', 'बॉटनिकल गार्डन', 'બોટનિકલ ગાર્ડન'],
      ['Ooty Lake', 'ऊटी झील', 'ઊટી તળાવ'],
      ['Coonoor', 'कुन्नूर', 'કુન્નૂર']
    ],
    mysuru: [
      ['Mysore Palace', 'मैसूर पैलेस', 'મૈસૂર પૅલેસ'],
      ['Chamundi Hills', 'चामुंडी पहाड़ियाँ', 'ચામુંડી ટેકરીઓ'],
      ['Abbey Falls, Coorg', 'एबी फॉल्स, कूर्ग', 'ઍબી ફૉલ્સ, કૂર્ગ'],
      ['Coffee estate, Coorg', 'कॉफ़ी बागान, कूर्ग', 'કૉફી બગીચો, કૂર્ગ']
    ],
    agra: [
      ['Taj Mahal', 'ताज महल', 'તાજમહેલ'],
      ['Agra Fort', 'आगरा किला', 'આગ્રા કિલ્લો'],
      ['Fatehpur Sikri', 'फतेहपुर सीकरी', 'ફતેહપુર સીકરી'],
      ['Vrindavan', 'वृंदावन', 'વૃંદાવન']
    ],
    uttarakhand: [
      ['Nainital', 'नैनीताल', 'નૈનીતાલ'],
      ['Kausani', 'कौसानी', 'કૌસાની'],
      ['Jim Corbett', 'जिम कॉर्बेट', 'જિમ કોર્બેટ'],
      ['Mukteshwar', 'मुक्तेश्वर', 'મુક્તેશ્વર']
    ],
    sikkim: [
      ['Tsomgo Lake', 'त्सोमगो झील', 'ત્સોમ્ગો તળાવ'],
      ['Pelling', 'पेलिंग', 'પેલિંગ'],
      ['MG Marg, Gangtok', 'एमजी मार्ग, गंगटोक', 'એમજી માર્ગ, ગંગટોક'],
      ['Yumthang Valley', 'युमथांग घाटी', 'યુમથાંગ ખીણ']
    ],
    meghalaya: [
      ['Dawki', 'डावकी', 'ડાવકી'],
      ['Cherrapunji (Sohra)', 'चेरापूंजी (सोहरा)', 'ચેરાપૂંજી (સોહરા)'],
      ['Mawlynnong', 'मावलिननॉन्ग', 'માવલિનનોંગ'],
      ['Umiam Lake, Shillong', 'उमियम झील, शिलांग', 'ઉમિયમ તળાવ, શિલોંગ']
    ],
    assam: [
      ['Kaziranga', 'काज़ीरंगा', 'કાઝીરંગા'],
      ['Jorhat', 'जोरहाट', 'જોરહાટ'],
      ['Majuli', 'माजुली', 'માજુલી'],
      ['Guwahati', 'गुवाहाटी', 'ગુવાહાટી']
    ],
    arunachal: [
      ['Tawang', 'तवांग', 'તવાંગ'],
      ['Sela Lake', 'सेला झील', 'સેલા તળાવ'],
      ['Nuranang Falls', 'नुरानांग जलप्रपात', 'નુરાનાંગ ધોધ'],
      ['Ziro Valley', 'ज़ीरो घाटी', 'ઝીરો ખીણ']
    ],
    nagaland: [
      ['Dzükou Valley', 'दज़ुकोऊ घाटी', 'ડઝુકોઉ ખીણ'],
      ['Kisama Heritage Village', 'किसामा हेरिटेज गाँव', 'કિસામા હેરિટેજ ગામ'],
      ['Khonoma', 'खोनोमा', 'ખોનોમા'],
      ['Kohima', 'कोहिमा', 'કોહિમા']
    ],
    manipur: [
      ['Loktak Lake', 'लोकतक झील', 'લોકતક તળાવ'],
      ['Kangla Fort, Imphal', 'कंगला किला, इंफाल', 'કાંગલા કિલ્લો, ઇમ્ફાલ'],
      ['Ima Keithel, Imphal', 'इमा कैथल, इंफाल', 'ઇમા કૈથલ, ઇમ્ફાલ'],
      ['Keibul Lamjao', 'केबुल लामजाओ', 'કેબુલ લામજાઓ']
    ],
    mizoram: [
      ['Aizawl', 'आइज़ोल', 'આઇઝોલ'],
      ['Solomon\'s Temple', 'सोलोमन टेंपल', 'સોલોમન ટેમ્પલ'],
      ['Vantawng Falls', 'वंतावंग जलप्रपात', 'વંતાવંગ ધોધ'],
      ['Reiek', 'रेइक', 'રેઇક']
    ],
    thailand: [
      ['Wat Arun, Bangkok', 'वाट अरुण, बैंकॉक', 'વાટ અરુણ, બેંગકોક'],
      ['Maya Bay, Krabi', 'माया बे, क्राबी', 'માયા બે, ક્રાબી'],
      ['Doi Suthep, Chiang Mai', 'दोई सुथेप, चियांग माई', 'દોઈ સુથેપ, ચિયાંગ માઈ'],
      ['Pattaya', 'पटाया', 'પટાયા']
    ],
    bali: [
      ['Bali sunset', 'बाली का सूर्यास्त', 'બાલીનો સૂર્યાસ્ત'],
      ['Nusa Penida', 'नुसा पेनिडा', 'નુસા પેનિડા'],
      ['Uluwatu', 'उलुवातु', 'ઉલુવાતુ'],
      ['Nusa Dua', 'नुसा दुआ', 'નુસા દુઆ']
    ],
    maldives: [
      ['Overwater villas', 'पानी पर बने विला', 'પાણી પરના વિલા'],
      ['Maafushi', 'माफुशी', 'માફુશી'],
      ['Resort islands', 'रिसॉर्ट द्वीप', 'રિસોર્ટ ટાપુઓ'],
      ['Dhigurah', 'धिगुरा', 'ધિગુરા']
    ],
    singapore: [
      ['Marina Bay', 'मरीना बे', 'મરીના બે'],
      ['Sentosa', 'सेंटोसा', 'સેન્ટોસા'],
      ['Little India', 'लिटिल इंडिया', 'લિટલ ઇન્ડિયા'],
      ['Mandai wildlife parks', 'मंडाई वन्यजीव पार्क', 'મંડાઈ વન્યજીવ પાર્ક']
    ],
    vietnam: [
      ['Golden Bridge, Da Nang', 'गोल्डन ब्रिज, दा नांग', 'ગોલ્ડન બ્રિજ, દા નાંગ'],
      ['Hoi An', 'होई आन', 'હોઈ આન'],
      ['Hanoi', 'हनोई', 'હનોઈ'],
      ['Ho Chi Minh City', 'हो ची मिन्ह सिटी', 'હો ચી મિન્હ સિટી']
    ],
    dubai: [
      ['Downtown Dubai', 'डाउनटाउन दुबई', 'ડાઉનટાઉન દુબઈ'],
      ['Desert safari', 'डेज़र्ट सफ़ारी', 'ડેઝર્ટ સફારી'],
      ['Dubai Marina', 'दुबई मरीना', 'દુબઈ મરીના'],
      ['Jumeirah', 'जुमेराह', 'જુમેરાહ']
    ],
    hongkong: [
      ['Victoria Peak', 'विक्टोरिया पीक', 'વિક્ટોરિયા પીક'],
      ['Lantau Island', 'लांताऊ द्वीप', 'લાન્તાઉ ટાપુ'],
      ['Kowloon markets', 'काउलून के बाज़ार', 'કાઉલૂનનાં બજારો'],
      ['Victoria Harbour', 'विक्टोरिया हार्बर', 'વિક્ટોરિયા હાર્બર']
    ]
  };
  // Changed a picture under its old name? Raise V here, and ?v= on this file in index.html: a browser keeps what it has for one address.
  var V = 3;
  var width = (window.devicePixelRatio || 1) <= 1.25 ? 640 : 1100, out = {};
  Object.keys(PLACES).forEach(function (slug) {
    out[slug] = PLACES[slug].map(function (p, i) {
      return { img: 'images/scenes/' + slug + '-' + (i + 1) + '-' + width + '.webp?v=' + V, name: p[0], name_hi: p[1], name_gu: p[2] };
    });
  });
  window.SkyScenes = out;
})();
