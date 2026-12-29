/* Skyline offers (festivals and dated trips) - the ONE list. Everything that shows an offer reads it:
     offers.html          the offers page (a tab per festival, a card per offer)
     index.html           the offers section (every live offer that has a `price`)
     diwali-promo.js      the small floating card on the homepage, Domestic and International
     the menu link        "<Festival> Offers" in the header of index.html, Domestic, International and Destination
   To add a destination: add an offer to its festival. To add a festival (Holi, summer holidays, Navratri, New Year...):
   add an entry. Nothing else needs editing.
   An offer disappears everywhere by itself at `until` (an exact moment in Indian time, +05:30). A festival with no live
   offer gets no tab and no card; with nothing live the card is gone, the menu link reads plain "Offers" and /offers says
   new offers are on the way. The first festival with a live offer is the one the menu link and the card show.
   An offer with its own page keeps its price there, with its fine print. One shown in full on /offers carries `price` and
   `priceNote` here, and the two are always shown together. Keep the _hi/_gu fields in step
   with the English (LANG-FIX-SPEC.md); a missing translation falls back to English. Every href is a page on this site ("name.html"); the checks below leave out anything else. */
(function () {
  'use strict';
  var FESTIVALS = [
    /* Dated and seasonal offers that are not a festival (owner's files, 29 Dec 2026). These have no page of their own: href is
       offers.html and `id` is the card's anchor there. `price` shows on /offers and in the homepage's offers section, always
       with its `priceNote` (who the price is for, and tax). promo: false = no floating card (its lamp is a Diwali one). */
    { id: 'season-2027', name: 'Winter & spring', name_hi: 'सर्दी और वसंत', name_gu: 'શિયાળો અને વસંત',
      when: 'January – April 2027', when_hi: 'जनवरी – अप्रैल 2027', when_gu: 'જાન્યુઆરી – એપ્રિલ 2027',
      label: '2027 Offers', label_hi: '2027 ऑफ़र', label_gu: '2027 ઓફર',
      accent: '#FFA630', promo: false,
      offers: [
        { id: 'kashmir-january', title: 'Kashmir in January', title_hi: 'जनवरी में कश्मीर', title_gu: 'જાન્યુઆરીમાં કાશ્મીર', href: 'offers.html',
          img: 'images/offers-2027/kashmir-january.jpg', illustrative: true, pos: '64% 50%',   // pos: which part of the picture a tall card keeps
          alt: 'A lantern-lit shikara on a lake at dusk, with houseboats and snowy mountains behind (illustrative)', alt_hi: 'शाम को झील में लालटेनों से रोशन शिकारा, पीछे हाउसबोट और बर्फ़ीले पहाड़ (AI से बना चित्र)', alt_gu: 'સાંજે સરોવરમાં ફાનસથી ઝળહળતો શિકારો, પાછળ હાઉસબોટ અને બરફીલા પર્વતો (AI ચિત્ર)',
          tag: '5N/6D', tag_hi: '5 रातें / 6 दिन', tag_gu: '5 રાત / 6 દિવસ',
          meta: 'Travel in January 2027', meta_hi: 'यात्रा जनवरी 2027 में', meta_gu: 'પ્રવાસ જાન્યુઆરી 2027માં',
          route: 'Srinagar · Sonamarg · Gulmarg · Pahalgam', route_hi: 'श्रीनगर · सोनमर्ग · गुलमर्ग · पहलगाम', route_gu: 'શ્રીનગર · સોનમર્ગ · ગુલમર્ગ · પહલગામ',
          price: '₹11,900', from: false,
          priceNote: 'per adult, for a group of 6 adults in 3 double rooms. 5% GST extra where applicable.', priceNote_hi: 'प्रति वयस्क, 3 डबल रूम में 6 वयस्कों के समूह के लिए। जहाँ लागू हो, 5% GST अलग से।', priceNote_gu: 'પ્રતિ વયસ્ક, 3 ડબલ રૂમમાં 6 વયસ્કોના ગ્રુપ માટે. લાગુ પડે ત્યાં 5% GST અલગથી.',
          inc: ['4 nights in Srinagar and 1 in Pahalgam, in 3-star deluxe hotels', 'Breakfast and dinner', 'Private non-AC Innova with heater, with Srinagar airport pick-up and drop', 'Permits, tolls, parking and driver allowance', '1-hour shikara ride on Dal Lake', 'Free stay for children up to 5, subject to hotel policy'],
          inc_hi: ['3-स्टार डीलक्स होटलों में श्रीनगर में 4 रातें और पहलगाम में 1 रात', 'नाश्ता और रात का खाना', 'हीटर वाली प्राइवेट नॉन-AC इनोवा, श्रीनगर एयरपोर्ट से पिक-अप और ड्रॉप', 'परमिट, टोल, पार्किंग और ड्राइवर भत्ता', 'डल झील पर 1 घंटे की शिकारा सैर', '5 साल तक के बच्चों का ठहरना मुफ़्त, होटल के नियमों के अनुसार'],
          inc_gu: ['3-સ્ટાર ડીલક્સ હોટેલમાં શ્રીનગરમાં 4 રાત અને પહલગામમાં 1 રાત', 'સવારનો નાસ્તો અને ડિનર', 'હીટરવાળી પ્રાઇવેટ નોન-AC ઇનોવા, શ્રીનગર એરપોર્ટથી પિક-અપ અને ડ્રોપ', 'પરમિટ, ટોલ, પાર્કિંગ અને ડ્રાઇવર ભથ્થું', 'દાલ સરોવર પર 1 કલાકની શિકારા રાઇડ', '5 વર્ષ સુધીનાં બાળકોનું રોકાણ મફત, હોટેલના નિયમો મુજબ'],
          exc: ['Flights, train tickets and lunch', 'Gulmarg Gondola: ₹1,850 per person for both phases', 'Local union vehicles for sightseeing in Gulmarg, Pahalgam and Sonamarg', 'Snow-chain vehicles, if the road needs them', 'Entry fees, pony rides, porters and activities'],
          exc_hi: ['फ़्लाइट, ट्रेन टिकट और दोपहर का खाना', 'गुलमर्ग गोंडोला: दोनों फ़ेज़ के लिए ₹1,850 प्रति व्यक्ति', 'गुलमर्ग, पहलगाम और सोनमर्ग में घूमने के लिए स्थानीय यूनियन की गाड़ियाँ', 'ज़रूरत पड़ने पर स्नो-चेन वाली गाड़ी', 'प्रवेश शुल्क, घुड़सवारी, पोर्टर और एक्टिविटी'],
          exc_gu: ['ફ્લાઇટ, ટ્રેન ટિકિટ અને લંચ', 'ગુલમર્ગ ગોંડોલા: બંને ફેઝ માટે ₹1,850 પ્રતિ વ્યક્તિ', 'ગુલમર્ગ, પહલગામ અને સોનમર્ગમાં ફરવા માટે સ્થાનિક યુનિયનનાં વાહનો', 'જરૂર પડે તો સ્નો-ચેઇનવાળું વાહન', 'પ્રવેશ ફી, ઘોડેસવારી, પોર્ટર અને એક્ટિવિટી'],
          until: '2027-02-01T00:00:00+05:30' },
        { id: 'shimla-manali', title: 'Shimla & Manali', title_hi: 'शिमला और मनाली', title_gu: 'શિમલા અને મનાલી', href: 'offers.html',
          img: 'images/offers-2027/shimla-manali.jpg', illustrative: true,
          alt: 'A family walking hand in hand through a snowy valley with pine trees and wooden cottages (illustrative)', alt_hi: 'बर्फ़ीली घाटी में हाथ पकड़कर चलता एक परिवार, आसपास चीड़ के पेड़ और लकड़ी के घर (AI से बना चित्र)', alt_gu: 'બરફીલી ખીણમાં હાથ પકડીને ચાલતો પરિવાર, આસપાસ પાઇનનાં વૃક્ષો અને લાકડાનાં ઘર (AI ચિત્ર)',
          tag: '5N/6D', tag_hi: '5 रातें / 6 दिन', tag_gu: '5 રાત / 6 દિવસ',
          meta: 'Off-season price', meta_hi: 'ऑफ़-सीज़न कीमत', meta_gu: 'ઓફ-સીઝન કિંમત',
          route: 'Chandigarh · Shimla · Kufri · Kullu · Manali · Solang', route_hi: 'चंडीगढ़ · शिमला · कुफरी · कुल्लू · मनाली · सोलंग', route_gu: 'ચંદીગઢ · શિમલા · કુફરી · કુલ્લુ · મનાલી · સોલંગ',
          price: '₹9,990', from: true,
          priceNote: 'per person. The exact price depends on your dates, group size and hotel; smaller groups pay more per person. 5% GST extra.', priceNote_hi: 'प्रति व्यक्ति। सही कीमत आपकी तारीख़ों, समूह के आकार और होटल पर निर्भर करती है; छोटे समूह में प्रति व्यक्ति कीमत ज़्यादा होती है। 5% GST अलग से।', priceNote_gu: 'પ્રતિ વ્યક્તિ. ચોક્કસ કિંમત તમારી તારીખો, ગ્રુપના કદ અને હોટેલ પર આધારિત છે; નાના ગ્રુપમાં પ્રતિ વ્યક્તિ કિંમત વધુ હોય છે. 5% GST અલગથી.',
          inc: ['2 nights in Shimla and 3 in Manali, in 3-star hotels', 'Breakfast and dinner', 'Vehicle for the whole trip, with pick-up and drop at Chandigarh airport or railway station', 'Sightseeing in Shimla, Kufri, Solang Valley and Manali', 'Tolls, parking, fuel and driver allowance'],
          inc_hi: ['3-स्टार होटलों में शिमला में 2 रातें और मनाली में 3 रातें', 'नाश्ता और रात का खाना', 'पूरी यात्रा के लिए गाड़ी, चंडीगढ़ एयरपोर्ट या रेलवे स्टेशन से पिक-अप और ड्रॉप', 'शिमला, कुफरी, सोलंग वैली और मनाली की सैर', 'टोल, पार्किंग, ईंधन और ड्राइवर भत्ता'],
          inc_gu: ['3-સ્ટાર હોટેલમાં શિમલામાં 2 રાત અને મનાલીમાં 3 રાત', 'સવારનો નાસ્તો અને ડિનર', 'આખી યાત્રા માટે વાહન, ચંદીગઢ એરપોર્ટ કે રેલવે સ્ટેશનથી પિક-અપ અને ડ્રોપ', 'શિમલા, કુફરી, સોલંગ વેલી અને મનાલીમાં સાઇટસીઇંગ', 'ટોલ, પાર્કિંગ, ઇંધણ અને ડ્રાઇવર ભથ્થું'],
          exc: ['Travel to and from Chandigarh, and lunch', 'Rohtang Pass, Atal Tunnel and Sissu', 'Entry tickets, ropeways, guides and adventure sports', 'Room heater, if the hotel charges for it', '4x4 vehicles in heavy snow'],
          exc_hi: ['चंडीगढ़ तक आना-जाना और दोपहर का खाना', 'रोहतांग दर्रा, अटल टनल और सिस्सू', 'प्रवेश टिकट, रोपवे, गाइड और एडवेंचर स्पोर्ट्स', 'रूम हीटर, अगर होटल इसका शुल्क ले', 'भारी बर्फ़बारी में 4x4 गाड़ी'],
          exc_gu: ['ચંદીગઢ સુધી આવવા-જવાનું અને લંચ', 'રોહતાંગ પાસ, અટલ ટનલ અને સિસ્સુ', 'પ્રવેશ ટિકિટ, રોપવે, ગાઇડ અને એડવેન્ચર સ્પોર્ટ્સ', 'રૂમ હીટર, જો હોટેલ તેનો ચાર્જ લે', 'ભારે બરફવર્ષામાં 4x4 વાહન'],
          until: '2027-04-01T00:00:00+05:30' },
        { id: 'beas-kashmir', title: 'Beas to Kashmir', title_hi: 'ब्यास से कश्मीर', title_gu: 'બિયાસથી કાશ્મીર', href: 'offers.html',
          img: 'images/offers-2027/beas-kashmir.jpg', illustrative: true,
          alt: 'A river through a green valley in spring, with pink blossom and snowy peaks (illustrative)', alt_hi: 'वसंत में हरी घाटी से बहती नदी, गुलाबी फूल और बर्फ़ीली चोटियाँ (AI से बना चित्र)', alt_gu: 'વસંતમાં લીલી ખીણમાંથી વહેતી નદી, ગુલાબી ફૂલો અને બરફીલાં શિખરો (AI ચિત્ર)',
          tag: '4N/5D', tag_hi: '4 रातें / 5 दिन', tag_gu: '4 રાત / 5 દિવસ',
          meta: 'Travel date 1 April 2027 · after Beas Dera darshan', meta_hi: 'यात्रा की तारीख़ 1 अप्रैल 2027 · ब्यास डेरा दर्शन के बाद', meta_gu: 'પ્રવાસ તારીખ 1 એપ્રિલ 2027 · બિયાસ ડેરા દર્શન પછી',
          route: 'Beas · Jammu · Pahalgam · Srinagar · Gulmarg · Sonamarg', route_hi: 'ब्यास · जम्मू · पहलगाम · श्रीनगर · गुलमर्ग · सोनमर्ग', route_gu: 'બિયાસ · જમ્મુ · પહલગામ · શ્રીનગર · ગુલમર્ગ · સોનમર્ગ',
          price: '₹12,500', from: false,
          priceNote: 'per person, with train tickets, hotels and sightseeing.', priceNote_hi: 'प्रति व्यक्ति, ट्रेन टिकट, होटल और साइटसीइंग सहित।', priceNote_gu: 'પ્રતિ વ્યક્તિ, ટ્રેન ટિકિટ, હોટેલ અને સાઇટસીઇંગ સહિત.',
          inc: ['3-star deluxe hotels', 'Pure vegetarian breakfast and dinner', '13-seater Tempo Traveller with heater', '1-hour shikara ride', 'Beas–Jammu and Jammu–Ahmedabad train tickets'],
          inc_hi: ['3-स्टार डीलक्स होटल', 'शुद्ध शाकाहारी नाश्ता और रात का खाना', 'हीटर वाला 13-सीटर टेम्पो ट्रैवलर', '1 घंटे की शिकारा सैर', 'ब्यास–जम्मू और जम्मू–अहमदाबाद ट्रेन टिकट'],
          inc_gu: ['3-સ્ટાર ડીલક્સ હોટેલ', 'શુદ્ધ શાકાહારી નાસ્તો અને ડિનર', 'હીટર સાથે 13-સીટર ટેમ્પો ટ્રાવેલર', '1 કલાકની શિકારા રાઇડ', 'બિયાસ–જમ્મુ અને જમ્મુ–અમદાવાદ ટ્રેન ટિકિટ'],
          note: 'Train booking opens on 30 January. Book early for confirmed tickets.', note_hi: 'ट्रेन की बुकिंग 30 जनवरी से शुरू होती है। कन्फ़र्म टिकट के लिए जल्दी बुक करें।', note_gu: 'ટ્રેન બુકિંગ 30 જાન્યુઆરીથી શરૂ થાય છે. કન્ફર્મ ટિકિટ માટે વહેલું બુકિંગ કરાવો.',
          until: '2027-04-01T00:00:00+05:30' },
        { id: 'beas-himachal', title: 'Beas to Himachal & Amritsar', title_hi: 'ब्यास से हिमाचल और अमृतसर', title_gu: 'બિયાસથી હિમાચલ અને અમૃતસર', href: 'offers.html',
          img: 'images/offers-2027/beas-himachal.jpg', illustrative: true,
          alt: 'A green meadow with a small lake, cedar forest and snowy mountains at sunset (illustrative)', alt_hi: 'सूर्यास्त के समय हरा मैदान, छोटी झील, देवदार का जंगल और बर्फ़ीले पहाड़ (AI से बना चित्र)', alt_gu: 'સૂર્યાસ્ત સમયે લીલું મેદાન, નાનું તળાવ, દેવદારનું જંગલ અને બરફીલા પર્વતો (AI ચિત્ર)',
          tag: '4N/5D', tag_hi: '4 रातें / 5 दिन', tag_gu: '4 રાત / 5 દિવસ',
          meta: 'Travel date 1 April 2027 · after Beas Dera darshan', meta_hi: 'यात्रा की तारीख़ 1 अप्रैल 2027 · ब्यास डेरा दर्शन के बाद', meta_gu: 'પ્રવાસ તારીખ 1 એપ્રિલ 2027 · બિયાસ ડેરા દર્શન પછી',
          route: 'Amritsar · Dalhousie · Khajjiar · Dharamshala · Amritsar', route_hi: 'अमृतसर · डलहौज़ी · खज्जियार · धर्मशाला · अमृतसर', route_gu: 'અમૃતસર · ડેલહાઉસી · ખજ્જિયાર · ધર્મશાલા · અમૃતસર',
          price: '₹11,990', from: false,
          priceNote: 'per person, with sleeper train ticket, hotels and sightseeing.', priceNote_hi: 'प्रति व्यक्ति, स्लीपर ट्रेन टिकट, होटल और साइटसीइंग सहित।', priceNote_gu: 'પ્રતિ વ્યક્તિ, સ્લીપર ટ્રેન ટિકિટ, હોટેલ અને સાઇટસીઇંગ સહિત.',
          inc: ['3-star hotels', 'Breakfast and dinner', '12-seater Tempo Traveller', 'Golden Temple and Wagah Border', 'Amritsar–Ahmedabad sleeper train ticket'],
          inc_hi: ['3-स्टार होटल', 'नाश्ता और रात का खाना', '12-सीटर टेम्पो ट्रैवलर', 'स्वर्ण मंदिर और वाघा बॉर्डर', 'अमृतसर–अहमदाबाद स्लीपर ट्रेन टिकट'],
          inc_gu: ['3-સ્ટાર હોટેલ', 'સવારનો નાસ્તો અને ડિનર', '12-સીટર ટેમ્પો ટ્રાવેલર', 'સુવર્ણ મંદિર અને વાઘા બોર્ડર', 'અમૃતસર–અમદાવાદ સ્લીપર ટ્રેન ટિકિટ'],
          note: 'Book early for confirmed train tickets.', note_hi: 'कन्फ़र्म ट्रेन टिकट के लिए जल्दी बुक करें।', note_gu: 'કન્ફર્મ ટ્રેન ટિકિટ માટે વહેલું બુકિંગ કરાવો.',
          until: '2027-04-01T00:00:00+05:30' }
      ] },
    { id: 'diwali', name: 'Diwali', name_hi: 'दिवाली', name_gu: 'દિવાળી',
      when: 'Sun 8 Nov 2026', when_hi: 'रविवार, 8 नवंबर 2026', when_gu: 'રવિવાર, 8 નવેમ્બર 2026',
      label: 'Diwali Offers', label_hi: 'दिवाली ऑफ़र', label_gu: 'દિવાળી ઓફર',   // the menu link and the card's heading
      accent: '#FFA630',
      offers: [
        { title: 'Diwali in Bali', title_hi: 'बाली में दिवाली', title_gu: 'બાલીમાં દિવાળી', href: 'diwali-bali.html',
          img: 'images/diwali-bali/hero-diwali.jpg', illustrative: true,
          tag: '7N/8D', tag_hi: '7 रातें / 8 दिन', tag_gu: '7 રાત / 8 દિવસ',
          meta: 'Departs Tue 3 Nov 2026 · Singapore Airlines from Ahmedabad', meta_hi: 'रवानगी मंगलवार, 3 नवंबर 2026 · अहमदाबाद से Singapore Airlines', meta_gu: 'પ્રસ્થાન: મંગળવાર, 3 નવેમ્બર 2026 · અમદાવાદથી Singapore Airlinesની ફ્લાઇટ',
          blurb: 'Kuta, Ubud and a private pool villa in Jimbaran, with Diwali on day 6.', blurb_hi: 'कुटा और उबुद के बाद जिम्बारन में एक प्राइवेट पूल विला। यात्रा के छठे दिन दिवाली है।', blurb_gu: 'કુટા અને ઉબુદ ઉપરાંત જિમ્બારનમાં એક પ્રાઇવેટ પૂલ વિલા, અને યાત્રાના છઠ્ઠા દિવસે દિવાળી.',
          alt: 'A resort path lined with lanterns and pools on Diwali evening (illustrative)', alt_hi: 'दिवाली की शाम रिज़ॉर्ट का एक रास्ता, जिसके किनारे-किनारे कंदील और पूल हैं (AI से बना चित्र)', alt_gu: 'દિવાળીની સાંજે રિસોર્ટનો રસ્તો, જેની બંને બાજુ ફાનસ અને પૂલ છે (AI ચિત્ર)',
          // illustrative: AI-made picture (chip "Illustrative · AI-generated" / AI से बना चित्र); stock: a stock photo standing in
          // for the place (chip "Illustrative · stock photo" / सांकेतिक चित्र). The floating card: `short` when it lists several offers, `solo` when this is the only one left; *_say is read aloud
          short: 'Bali 7N/8D', short_hi: 'बाली 7 रातें', short_gu: 'બાલી 7 રાત',
          short_say: 'Bali, 7 nights', short_say_hi: 'बाली, 7 रातें', short_say_gu: 'બાલી, 7 રાત',
          solo: 'Diwali Special · departs 3 Nov', solo_hi: 'दिवाली स्पेशल · रवानगी 3 नवंबर', solo_gu: 'દિવાળી સ્પેશિયલ · પ્રસ્થાન 3 નવેમ્બર',
          solo_say: 'Diwali in Bali, Diwali Special: departs 3 November.', solo_say_hi: 'बाली में दिवाली, दिवाली स्पेशल: रवानगी 3 नवंबर।', solo_say_gu: 'બાલીમાં દિવાળી, દિવાળી સ્પેશિયલ: પ્રસ્થાન 3 નવેમ્બર.',
          until: '2026-11-03T00:00:00+05:30' },
        { title: 'Lakshadweep Escape', title_hi: 'लक्षद्वीप की सैर', title_gu: 'લક્ષદ્વીપની સફર', href: 'diwali-lakshadweep.html',
          img: 'images/diwali-lakshadweep/lagoon-card.jpg', illustrative: false, stock: true,
          tag: '3N/4D', tag_hi: '3 रातें / 4 दिन', tag_gu: '3 રાત / 4 દિવસ',
          meta: 'Travel 5 – 20 Nov 2026 · Flight tickets extra', meta_hi: 'यात्रा 5 – 20 नवंबर 2026 · फ़्लाइट टिकट अलग से', meta_gu: 'પ્રવાસ 5 – 20 નવેમ્બર 2026 · ફ્લાઇટ ટિકિટ અલગથી',
          blurb: 'Two nights on Agatti and one on Bangaram: turquoise lagoons, white sand and a Kalpitti Island tour by glass-bottom boat.', blurb_hi: 'अगत्ती पर दो रातें और बंगारम पर एक रात: फ़िरोज़ी लैगून, सफ़ेद रेत और ग्लास-बॉटम बोट से कल्पित्ती द्वीप की सैर।', blurb_gu: 'અગત્તી પર બે રાત અને બંગારમ પર એક રાત: પીરોજી લગૂન, સફેદ રેતી અને ગ્લાસ-બોટમ બોટથી કલ્પિત્તી ટાપુની સફર.',
          alt: 'A small palm-covered island and a wooden boat on a turquoise lagoon (illustrative stock photo)', alt_hi: 'फ़िरोज़ी लैगून में नारियल के पेड़ों वाला एक छोटा द्वीप और लकड़ी की नाव (सांकेतिक चित्र)', alt_gu: 'પીરોજી લગૂનમાં નાળિયેરીનાં વૃક્ષોવાળો નાનો ટાપુ અને લાકડાની હોડી (પ્રતીકાત્મક ચિત્ર)',
          short: 'Lakshadweep 3N/4D', short_hi: 'लक्षद्वीप 3 रातें', short_gu: 'લક્ષદ્વીપ 3 રાત',
          short_say: 'Lakshadweep, 3 nights', short_say_hi: 'लक्षद्वीप, 3 रातें', short_say_gu: 'લક્ષદ્વીપ, 3 રાત',
          solo: 'Diwali Special · travel 5–\u206020\u00a0Nov', solo_hi: 'दिवाली स्पेशल · यात्रा 5–\u206020\u00a0नवंबर', solo_gu: 'દિવાળી સ્પેશિયલ · પ્રવાસ 5–\u206020\u00a0નવેમ્બર',
          solo_say: 'Lakshadweep Escape, Diwali Special: travel 5 to 20 November.', solo_say_hi: 'लक्षद्वीप की सैर, दिवाली स्पेशल: यात्रा 5 से 20 नवंबर।', solo_say_gu: 'લક્ષદ્વીપની સફર, દિવાળી સ્પેશિયલ: પ્રવાસ 5 થી 20 નવેમ્બર.',
          until: '2026-11-21T00:00:00+05:30' }
      ] }
  ];

  // Guard rails for future edits: a festival id is lowercase letters, digits and dashes; an offer must link to a page of
  // this site ("name.html", nothing else) and have a real end date; an accent must be a colour code. Anything else is
  // left out (and reported in the browser console) rather than shown.
  var PAGE = /^[A-Za-z0-9][A-Za-z0-9._-]*\.html$/, HEX = /^#[0-9a-fA-F]{3,8}$/;
  FESTIVALS = FESTIVALS.filter(function (f) { return /^[a-z0-9-]+$/.test(f.id || ''); }).map(function (f) {
    var g = {}; for (var k in f) g[k] = f[k];
    g.accent = HEX.test(f.accent || '') ? f.accent : '#FFA630';
    g.offers = (f.offers || []).filter(function (o) {
      var ok = PAGE.test(o.href || '') && !isNaN(new Date(o.until));
      if (!ok && window.console) console.warn('offers-data.js: offer left out (href must be a page.html, until a date):', o.title);
      return ok;
    });
    return g;
  });

  function tr(o, k, lang) { return (o && (o[k + '_' + lang] || o[k])) || ''; }
  // every live offer that carries a price, for the homepage's offers section
  function priced(now) {
    return live(now).reduce(function (a, x) { return a.concat(x.offers.filter(function (o) { return o.price && o.priceNote && o.id; }).map(function (o) { return { f: x.f, o: o }; })); }, []);
  }
  function isLive(o, now) { return new Date(o.until) > now; }
  // [{ f: festival, offers: [its live offers] }], festivals with nothing live left out, in the order above
  function live(now) {
    now = now || new Date();
    return FESTIVALS.map(function (f) { return { f: f, offers: f.offers.filter(function (o) { return isLive(o, now); }) }; })
      .filter(function (x) { return x.offers.length; });
  }
  // The header link keeps its place all year (people learn where it is): "<Festival> Offers" opening that festival's tab
  // while it has a live offer, plain "Offers" (the page then says new offers are on the way) when nothing is live.
  var ANY = { label: 'Offers', label_hi: 'ऑफ़र', label_gu: 'ઓફર' };
  function menu(lang, now) {
    var x = live(now)[0];
    return x ? { href: 'offers.html?festival=' + x.f.id, label: tr(x.f, 'label', lang), festival: x.f.id }
             : { href: 'offers.html', label: tr(ANY, 'label', lang), festival: null };
  }
  // Pages that are themselves offers (or the offers page): the floating card stays off them.
  function isOfferPage(pathname) {
    var p = String(pathname || '').replace(/\/+$/, '').split('/').pop().replace(/\.html$/, '');
    if (p === 'offers') return true;
    return FESTIVALS.some(function (f) { return f.offers.some(function (o) { return o.href.replace(/\.html$/, '') === p; }); });
  }
  window.SkyOffers = { FESTIVALS: FESTIVALS, tr: tr, live: live, priced: priced, menu: menu, isOfferPage: isOfferPage };
})();
