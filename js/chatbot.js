(() => {
 "use strict";
 const launch=document.querySelector(".chat-launch");
 const panel=document.querySelector(".chat-panel");
 if(!launch||!panel)return;
 const config=window.PARVATHI_CONFIG||{};
 const messages=panel.querySelector(".chat-messages");
 const form=panel.querySelector(".chat-form");
 const input=form?.querySelector("input");
 const close=panel.querySelector(".chat-close");
 if(!messages||!form||!input)return;

 const phone=String(config.whatsappNumber||"").replace(/\D/g,"");
 const email=String(config.email||"");
 const language=()=>localStorage.getItem("plw-lang")||"en";
 const phoneText=phone.length===12&&phone.startsWith("91")
  ? "+91 "+phone.slice(2,7)+" "+phone.slice(7)
  : (phone?"+"+phone:"");

 const answers=[
  {id:"pricing",keys:["price","pricing","cost","charge","charges","package","budget","₹","rate","ಬೆಲೆ","ವೆಚ್ಚ","कीमत","दाम","कितना"],
   en:"Our introductory packages start at ₹1,999 for a one-page website, ₹4,999 for a professional 4–5 page website and ₹6,999 for an AI-enhanced website. The final quote depends on the pages, content and features you need.",
   kn:"ನಮ್ಮ ಆರಂಭಿಕ ಪ್ಯಾಕೇಜ್‌ಗಳು ಒಂದು ಪುಟದ ವೆಬ್‌ಸೈಟ್‌ಗೆ ₹1,999, 4–5 ಪುಟಗಳ ವೃತ್ತಿಪರ ವೆಬ್‌ಸೈಟ್‌ಗೆ ₹4,999 ಮತ್ತು AI ಸುಧಾರಿತ ವೆಬ್‌ಸೈಟ್‌ಗೆ ₹6,999ರಿಂದ ಆರಂಭವಾಗುತ್ತವೆ. ಅಂತಿಮ ದರವು ಪುಟಗಳು, ವಿಷಯ ಮತ್ತು ವೈಶಿಷ್ಟ್ಯಗಳನ್ನು ಅವಲಂಬಿಸಿದೆ.",
   hi:"हमारे शुरुआती पैकेज एक-पेज वेबसाइट के लिए ₹1,999, पेशेवर 4–5 पेज वेबसाइट के लिए ₹4,999 और AI-संवर्धित वेबसाइट के लिए ₹6,999 से शुरू होते हैं। अंतिम कीमत पेज, सामग्री और सुविधाओं पर निर्भर करती है।"},
  {id:"timeline",keys:["time","times","timing","timings","timimgs","timeline","delivery","days","duration","when","how long","ಸಮಯ","ಎಷ್ಟು ದಿನ","ಡೆಲಿವರಿ","समय","कितने दिन","कब तक"],
   en:"A simple website often takes around 3–7 working days after we receive the required text, images and approvals. Larger websites or custom features may take longer. We'll confirm the schedule before starting.",
   kn:"ಅಗತ್ಯ ಪಠ್ಯ, ಚಿತ್ರಗಳು ಮತ್ತು ಅನುಮೋದನೆಗಳು ದೊರೆತ ನಂತರ ಸರಳ ವೆಬ್‌ಸೈಟ್‌ಗೆ ಸಾಮಾನ್ಯವಾಗಿ 3–7 ಕೆಲಸದ ದಿನಗಳು ಬೇಕಾಗಬಹುದು. ದೊಡ್ಡ ವೆಬ್‌ಸೈಟ್‌ಗಳು ಅಥವಾ ಕಸ್ಟಮ್ ವೈಶಿಷ್ಟ್ಯಗಳಿಗೆ ಹೆಚ್ಚು ಸಮಯ ಬೇಕಾಗಬಹುದು. ಪ್ರಾರಂಭಿಸುವ ಮೊದಲು ವೇಳಾಪಟ್ಟಿಯನ್ನು ದೃಢಪಡಿಸುತ್ತೇವೆ.",
   hi:"ज़रूरी टेक्स्ट, तस्वीरें और मंज़ूरी मिलने के बाद साधारण वेबसाइट में लगभग 3–7 कार्यदिवस लग सकते हैं। बड़ी वेबसाइट या कस्टम सुविधाओं में अधिक समय लग सकता है। शुरुआत से पहले समय-सीमा तय करेंगे।"},
  {id:"contact",keys:["contact","phone","call","number","whatsapp","mobile","ಸಂಪರ್ಕ","ಫೋನ್","ಕರೆ","संपर्क","फ़ोन","कॉल","व्हाट्सएप"],
   en:"You can call or WhatsApp us at "+(phoneText||"the number on our Contact page")+". Click-to-chat opens WhatsApp with a draft message; you review and send it yourself.",
   kn:"ನೀವು "+(phoneText||"ನಮ್ಮ ಸಂಪರ್ಕ ಪುಟದಲ್ಲಿರುವ ಸಂಖ್ಯೆಗೆ")+" ಕರೆ ಮಾಡಬಹುದು ಅಥವಾ WhatsApp ಸಂದೇಶ ಕಳುಹಿಸಬಹುದು. ಕ್ಲಿಕ್-ಟು-ಚಾಟ್ ಕರಡು ಸಂದೇಶವನ್ನು ತೆರೆಯುತ್ತದೆ; ಪರಿಶೀಲಿಸಿ ನೀವೇ ಕಳುಹಿಸಬೇಕು.",
   hi:"आप हमें "+(phoneText||"हमारे संपर्क पेज पर दिए नंबर")+" पर कॉल या WhatsApp कर सकते हैं। क्लिक-टू-चैट एक ड्राफ़्ट संदेश खोलता है; आप उसे जाँचकर स्वयं भेजते हैं।"},
  {id:"email",keys:["email","mail","ईमेल","इमेल","ಮೇಲ್","ಇಮೇಲ್"],
   en:"Our email address is "+(email||"shown on the Contact page")+". Please include your business name and what kind of website you need.",
   kn:"ನಮ್ಮ ಇಮೇಲ್ ವಿಳಾಸ "+(email||"ಸಂಪರ್ಕ ಪುಟದಲ್ಲಿದೆ")+". ದಯವಿಟ್ಟು ನಿಮ್ಮ ವ್ಯಾಪಾರದ ಹೆಸರು ಮತ್ತು ಬೇಕಾದ ವೆಬ್‌ಸೈಟ್ ಪ್ರಕಾರವನ್ನು ತಿಳಿಸಿ.",
   hi:"हमारा ईमेल पता "+(email||"संपर्क पेज पर दिया गया है")+" है। कृपया अपने व्यवसाय का नाम और किस तरह की वेबसाइट चाहिए, यह लिखें।"},
  {id:"domain",keys:["domain","domains","url","डोमेन","ಡೊಮೇನ್"],
   en:"You can start with the free Cloudflare Pages address. A custom domain such as yourbusiness.com is optional and usually has a separate registration and renewal cost.",
   kn:"ಉಚಿತ Cloudflare Pages ವಿಳಾಸದಿಂದ ಪ್ರಾರಂಭಿಸಬಹುದು. yourbusiness.com ತರಹದ ಕಸ್ಟಮ್ ಡೊಮೇನ್ ಐಚ್ಛಿಕವಾಗಿದ್ದು, ಸಾಮಾನ್ಯವಾಗಿ ನೋಂದಣಿ ಮತ್ತು ನವೀಕರಣಕ್ಕೆ ಪ್ರತ್ಯೇಕ ವೆಚ್ಚವಿರುತ್ತದೆ.",
   hi:"आप मुफ़्त Cloudflare Pages पते से शुरुआत कर सकते हैं। yourbusiness.com जैसा कस्टम डोमेन वैकल्पिक है और उसके पंजीकरण व नवीनीकरण का अलग खर्च होता है।"},
  {id:"hosting",keys:["hosting","host","cloudflare","github","होस्टिंग","ಹೋಸ್ಟಿಂಗ್"],
   en:"The agency website is hosted on Cloudflare Pages and connected to GitHub. New commits to the connected main branch can trigger automatic deployment. A custom domain is optional.",
   kn:"ಏಜೆನ್ಸಿ ವೆಬ್‌ಸೈಟ್ Cloudflare Pagesನಲ್ಲಿ ಹೋಸ್ಟ್ ಆಗಿದ್ದು GitHubಗೆ ಸಂಪರ್ಕಿಸಲಾಗಿದೆ. ಸಂಪರ್ಕಿತ main branchಗೆ ಹೊಸ commit ಮಾಡಿದಾಗ ಸ್ವಯಂಚಾಲಿತ ಡಿಪ್ಲಾಯ್‌ಮೆಂಟ್ ಪ್ರಾರಂಭವಾಗಬಹುದು. ಕಸ್ಟಮ್ ಡೊಮೇನ್ ಐಚ್ಛಿಕ.",
   hi:"एजेंसी वेबसाइट Cloudflare Pages पर होस्ट है और GitHub से जुड़ी है। कनेक्टेड main branch में नया commit होने पर वेबसाइट अपने-आप deploy हो सकती है। कस्टम डोमेन वैकल्पिक है।"},
  {id:"ai",keys:["ai","chatbot","assistant","artificial intelligence","एआई","चैटबॉट","ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ"],
   en:"The website currently has a local FAQ chatbot that works without an AI API key. A live AI assistant is optional and needs a secure server-side integration; API usage may cost extra.",
   kn:"ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಪ್ರಸ್ತುತ AI API ಕೀ ಇಲ್ಲದೇ ಕಾರ್ಯನಿರ್ವಹಿಸುವ ಸ್ಥಳೀಯ FAQ ಚಾಟ್‌ಬಾಟ್ ಇದೆ. ನೈಜ AI ಸಹಾಯಕ ಐಚ್ಛಿಕವಾಗಿದ್ದು ಸುರಕ್ಷಿತ ಸರ್ವರ್-ಸೈಡ್ ಸಂಪರ್ಕ ಬೇಕು; API ಬಳಕೆಗೆ ಹೆಚ್ಚುವರಿ ವೆಚ್ಚ ಇರಬಹುದು.",
   hi:"वेबसाइट में अभी स्थानीय FAQ चैटबॉट है जो AI API key के बिना चलता है। लाइव AI सहायक वैकल्पिक है और इसके लिए सुरक्षित सर्वर-साइड एकीकरण चाहिए; API उपयोग का अलग शुल्क हो सकता है।"},
  {id:"services",keys:["service","services","website","websites","design","development","ಸೇವೆ","ವೆಬ್‌ಸೈಟ್","सेवा","वेबसाइट","डिज़ाइन"],
   en:"We build responsive business websites, multi-page service sites, portfolio pages, WhatsApp enquiry flows and FAQ chatbots. Optional features are agreed after understanding your business.",
   kn:"ನಾವು ರೆಸ್ಪಾನ್ಸಿವ್ ವ್ಯಾಪಾರ ವೆಬ್‌ಸೈಟ್‌ಗಳು, ಬಹುಪುಟ ಸೇವಾ ಸೈಟ್‌ಗಳು, ಪೋರ್ಟ್‌ಫೋಲಿಯೊ ಪುಟಗಳು, WhatsApp ವಿಚಾರಣೆ ವ್ಯವಸ್ಥೆಗಳು ಮತ್ತು FAQ ಚಾಟ್‌ಬಾಟ್‌ಗಳನ್ನು ನಿರ್ಮಿಸುತ್ತೇವೆ. ನಿಮ್ಮ ವ್ಯಾಪಾರವನ್ನು ತಿಳಿದ ನಂತರ ಐಚ್ಛಿಕ ವೈಶಿಷ್ಟ್ಯಗಳನ್ನು ಒಪ್ಪುತ್ತೇವೆ.",
   hi:"हम रिस्पॉन्सिव व्यवसाय वेबसाइटें, मल्टी-पेज सेवा साइटें, पोर्टफोलियो पेज, WhatsApp पूछताछ और FAQ चैटबॉट बनाते हैं। आपके व्यवसाय को समझने के बाद वैकल्पिक सुविधाएँ तय की जाती हैं।"},
  {id:"process",keys:["process","steps","start","begin","how to","शुरू","प्रक्रिया","ಹೇಗೆ","ಪ್ರಕ್ರಿಯೆ"],
   en:"The usual process is: tell us about your business, agree the scope and quote, review the design, request the included revisions, then approve launch and handover.",
   kn:"ಸಾಮಾನ್ಯ ಪ್ರಕ್ರಿಯೆ: ನಿಮ್ಮ ವ್ಯಾಪಾರದ ಬಗ್ಗೆ ತಿಳಿಸಿ, ಕೆಲಸದ ವ್ಯಾಪ್ತಿ ಮತ್ತು ದರ ಒಪ್ಪಿ, ವಿನ್ಯಾಸ ಪರಿಶೀಲಿಸಿ, ಸೇರಿರುವ ತಿದ್ದುಪಡಿಗಳನ್ನು ಕೇಳಿ, ನಂತರ ಬಿಡುಗಡೆ ಮತ್ತು ಹಸ್ತಾಂತರ ಅನುಮೋದಿಸಿ.",
   hi:"आम प्रक्रिया है: व्यवसाय के बारे में बताएँ, काम का दायरा और कोटेशन तय करें, डिज़ाइन देखें, शामिल संशोधन माँगें, फिर लॉन्च और हैंडओवर मंज़ूर करें।"},
  {id:"portfolio",keys:["portfolio","demo","examples","sample","work","projects","पोर्टफोलियो","डेमो","उदाहरण","ಕೆಲಸ","ಡೆಮೊ"],
   en:"The portfolio includes fictional sample concepts for restaurants, salons, fitness studios, interiors and painting contractors. They demonstrate possible layouts; they are not represented as completed client projects.",
   kn:"ಪೋರ್ಟ್‌ಫೋಲಿಯೊದಲ್ಲಿ ರೆಸ್ಟೋರೆಂಟ್, ಸಲೂನ್, ಫಿಟ್‌ನೆಸ್ ಸ್ಟುಡಿಯೋ, ಇಂಟೀರಿಯರ್ ಮತ್ತು ಪೇಂಟಿಂಗ್ ಗುತ್ತಿಗೆದಾರರಿಗಾಗಿ ಕಲ್ಪಿತ ಮಾದರಿ ಪರಿಕಲ್ಪನೆಗಳಿವೆ. ಅವು ವಿನ್ಯಾಸ ಮಾದರಿಗಳು; ಪೂರ್ಣಗೊಂಡ ಗ್ರಾಹಕ ಯೋಜನೆಗಳೆಂದು ಹೇಳುವುದಿಲ್ಲ.",
   hi:"पोर्टफोलियो में रेस्तराँ, सैलून, फिटनेस स्टूडियो, इंटीरियर और पेंटिंग ठेकेदारों के काल्पनिक नमूना कॉन्सेप्ट हैं। ये डिज़ाइन उदाहरण हैं, पूरे किए गए ग्राहक प्रोजेक्ट नहीं।"},
  {id:"maintenance",keys:["maintenance","support","updates","change","changes","edit","help after","सपोर्ट","रखरखाव","ಬೆಂಬಲ","ನಿರ್ವಹಣೆ"],
   en:"Post-launch updates and maintenance can be arranged separately. We'll agree the tasks, response expectations and fee in writing before ongoing support begins.",
   kn:"ಬಿಡುಗಡೆಯ ನಂತರದ ಅಪ್‌ಡೇಟ್ ಮತ್ತು ನಿರ್ವಹಣೆಯನ್ನು ಪ್ರತ್ಯೇಕವಾಗಿ ವ್ಯವಸ್ಥೆ ಮಾಡಬಹುದು. ನಿರಂತರ ಬೆಂಬಲ ಆರಂಭಿಸುವ ಮೊದಲು ಕೆಲಸಗಳು, ಪ್ರತಿಕ್ರಿಯೆ ನಿರೀಕ್ಷೆಗಳು ಮತ್ತು ಶುಲ್ಕವನ್ನು ಬರವಣಿಗೆಯಲ್ಲಿ ಒಪ್ಪುತ್ತೇವೆ.",
   hi:"लॉन्च के बाद अपडेट और रखरखाव अलग से तय किए जा सकते हैं। नियमित सहायता शुरू करने से पहले काम, जवाब देने की अपेक्षा और शुल्क लिखित रूप में तय होंगे।"},
  {id:"payment",keys:["payment","advance","pay","paying","ಪಾವತಿ","भुगतान","अग्रिम"],
   en:"Payment milestones are confirmed in the written project quote before development starts. Domain registration, premium services and third-party usage costs are listed separately unless included.",
   kn:"ಅಭಿವೃದ್ಧಿ ಪ್ರಾರಂಭಿಸುವ ಮೊದಲು ಬರಹದ ಯೋಜನಾ ದರಪತ್ರದಲ್ಲಿ ಪಾವತಿ ಹಂತಗಳನ್ನು ದೃಢಪಡಿಸಲಾಗುತ್ತದೆ. ಸೇರಿಸದಿದ್ದರೆ ಡೊಮೇನ್ ನೋಂದಣಿ, ಪ್ರೀಮಿಯಂ ಸೇವೆಗಳು ಮತ್ತು ಮೂರನೇ ವ್ಯಕ್ತಿಯ ಬಳಕೆ ವೆಚ್ಚಗಳನ್ನು ಪ್ರತ್ಯೇಕವಾಗಿ ತಿಳಿಸಲಾಗುತ್ತದೆ.",
   hi:"डेवलपमेंट शुरू होने से पहले लिखित प्रोजेक्ट कोटेशन में भुगतान के चरण तय होंगे। शामिल न होने पर डोमेन पंजीकरण, प्रीमियम सेवाएँ और थर्ड-पार्टी उपयोग लागत अलग दिखाई जाएगी।"}
 ];

 const labels={
  en:{greeting:"Hi! I'm the Parvathi LocalWeb Studio assistant. Ask about websites, pricing or the next steps.",quick:"Quick questions",actions:"Ready to take the next step?",packages:"View packages",project:"Start a project",whatsapp:"Chat on WhatsApp",unknown:"I couldn't confidently match that question. Try one of the topics below, view the FAQs, or contact us directly.",faq:"Read all FAQs",sent:"WhatsApp will open with a draft message. Review it and press Send when you're ready.",thinking:"Checking that for you…",tooLong:"Please keep your question under 500 characters."},
  kn:{greeting:"ನಮಸ್ಕಾರ! ನಾನು Parvathi LocalWeb Studio ಸಹಾಯಕ. ವೆಬ್‌ಸೈಟ್, ಬೆಲೆ ಅಥವಾ ಮುಂದಿನ ಹಂತಗಳ ಬಗ್ಗೆ ಕೇಳಿ.",quick:"ತ್ವರಿತ ಪ್ರಶ್ನೆಗಳು",actions:"ಮುಂದಿನ ಹಂತಕ್ಕೆ ಸಿದ್ಧವೇ?",packages:"ಪ್ಯಾಕೇಜ್‌ಗಳನ್ನು ನೋಡಿ",project:"ಯೋಜನೆ ಪ್ರಾರಂಭಿಸಿ",whatsapp:"WhatsAppನಲ್ಲಿ ಚಾಟ್ ಮಾಡಿ",unknown:"ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಖಚಿತವಾಗಿ ಗುರುತಿಸಲಾಗಲಿಲ್ಲ. ಕೆಳಗಿನ ವಿಷಯಗಳನ್ನು ಪ್ರಯತ್ನಿಸಿ, FAQ ನೋಡಿ ಅಥವಾ ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸಿ.",faq:"ಎಲ್ಲಾ FAQ ನೋಡಿ",sent:"WhatsApp ಕರಡು ಸಂದೇಶದೊಂದಿಗೆ ತೆರೆಯುತ್ತದೆ. ಪರಿಶೀಲಿಸಿ ಸಿದ್ಧವಾದಾಗ Send ಒತ್ತಿ.",thinking:"ನಿಮಗಾಗಿ ಪರಿಶೀಲಿಸುತ್ತಿದ್ದೇನೆ…",tooLong:"ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು 500 ಅಕ್ಷರಗಳೊಳಗೆ ಇರಿಸಿ."},
  hi:{greeting:"नमस्ते! मैं Parvathi LocalWeb Studio सहायक हूँ। वेबसाइट, कीमत या अगले कदमों के बारे में पूछें।",quick:"त्वरित सवाल",actions:"अगला कदम उठाने के लिए तैयार?",packages:"पैकेज देखें",project:"प्रोजेक्ट शुरू करें",whatsapp:"WhatsApp पर चैट करें",unknown:"मैं इस सवाल को निश्चित रूप से समझ नहीं पाया। नीचे दिए विषय चुनें, FAQ देखें या सीधे संपर्क करें।",faq:"सभी FAQ पढ़ें",sent:"WhatsApp एक ड्राफ़्ट संदेश के साथ खुलेगा। जाँचें और तैयार होने पर Send दबाएँ।",thinking:"मैं आपके लिए जाँच रहा हूँ…",tooLong:"कृपया अपना सवाल 500 अक्षरों से कम रखें।"}
 };
 const suggestions={
  en:[["Pricing","What are your website prices?"],["Timing","How long does a website take?"],["Services","What services do you offer?"],["Contact","How can I contact you?"],["AI","Does the chatbot use AI?"]],
  kn:[["ಬೆಲೆ","ವೆಬ್‌ಸೈಟ್ ಬೆಲೆ ಎಷ್ಟು?"],["ಸಮಯ","ವೆಬ್‌ಸೈಟ್ ಮಾಡಲು ಎಷ್ಟು ದಿನ?"],["ಸೇವೆಗಳು","ನೀವು ಯಾವ ಸೇವೆಗಳನ್ನು ನೀಡುತ್ತೀರಿ?"],["ಸಂಪರ್ಕ","ನಿಮ್ಮನ್ನು ಹೇಗೆ ಸಂಪರ್ಕಿಸಬಹುದು?"],["AI","ಚಾಟ್‌ಬಾಟ್ AI ಬಳಸುತ್ತದೆಯೇ?"]],
  hi:[["कीमत","वेबसाइट की कीमत कितनी है?"],["समय","वेबसाइट बनने में कितना समय लगेगा?"],["सेवाएँ","आप कौन-सी सेवाएँ देते हैं?"],["संपर्क","आपसे संपर्क कैसे करें?"],["AI","क्या चैटबॉट AI का उपयोग करता है?"]]
 };
 function normalize(text){return String(text).toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}\s₹]/gu," ").replace(/\s+/g," ").trim();}
 function editDistance(a,b){
  const row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){let diagonal=row[0];row[0]=i;for(let j=1;j<=b.length;j++){const above=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,diagonal+(a[i-1]===b[j-1]?0:1));diagonal=above;}}
  return row[b.length];
 }
 function matchesKeyword(query,keyword){
  if(query.includes(keyword))return true;
  const keyWords=keyword.split(" ");
  if(keyWords.length>1)return false;
  return query.split(" ").some(token=>{
   if(token.length<5||keyword.length<5)return false;
   const limit=Math.min(2,Math.floor(Math.max(token.length,keyword.length)/4));
   return Math.abs(token.length-keyword.length)<=limit&&editDistance(token,keyword)<=limit;
  });
 }
 function findAnswer(question){
  const query=normalize(question);
  const match=answers.find(item=>item.keys.some(key=>matchesKeyword(query,normalize(key))));
  return match||null;
 }
 function addBubble(text,role){
  const bubble=document.createElement("div");
  bubble.className="bubble "+role;
  bubble.textContent=text;
  messages.appendChild(bubble);
  messages.scrollTop=messages.scrollHeight;
 }
 function addPendingBubble(text){
  const bubble=document.createElement("div");
  bubble.className="bubble bot";
  bubble.textContent=text;
  bubble.setAttribute("aria-label",text);
  messages.appendChild(bubble);
  messages.scrollTop=messages.scrollHeight;
  return bubble;
 }
 function buildActionLinks(){
  const shelf=document.createElement("div");
  shelf.className="chat-action-shelf";
  const heading=document.createElement("strong");
  heading.textContent=labels[language()].actions;
  shelf.appendChild(heading);
  const links=document.createElement("div");
  links.className="chat-action-links";
  const pkg=document.createElement("a");
  pkg.href="/pricing.html";pkg.className="chat-action-link";pkg.textContent=labels[language()].packages;
  const project=document.createElement("a");
  project.href="/start-project.html";project.className="chat-action-link primary";project.textContent=labels[language()].project;
  const faq=document.createElement("a");
  faq.href="/faq.html";faq.className="chat-action-link";faq.textContent=labels[language()].faq;
  links.append(pkg,project,faq);
  if(phone){
   const wa=document.createElement("a");
   wa.href="https://wa.me/"+phone+"?text="+encodeURIComponent("Hello Parvathi LocalWeb Studio, I would like to discuss a website project.");
   wa.target="_blank";wa.rel="noopener noreferrer";wa.className="chat-action-link whatsapp";wa.textContent=labels[language()].whatsapp;
   links.appendChild(wa);
  }
  shelf.appendChild(links);
  return shelf;
 }
 function buildSuggestions(){
  const area=document.createElement("div");
  area.className="chat-suggestions";
  const title=document.createElement("strong");
  title.className="chat-suggestions-title";
  title.textContent=labels[language()].quick;
  area.appendChild(title);
  (suggestions[language()]||suggestions.en).forEach(([label,question])=>{
   const button=document.createElement("button");
   button.type="button";button.className="chat-suggestion";button.textContent=label;
   button.addEventListener("click",()=>answer(question));
   area.appendChild(button);
  });
  return area;
 }
 function refreshTools(){
  panel.querySelector(".chat-suggestions")?.remove();
  panel.querySelector(".chat-action-shelf")?.remove();
  const actions=buildActionLinks();
  const quick=buildSuggestions();
  form.parentElement.insertBefore(actions,form);
  form.parentElement.insertBefore(quick,actions);
 }
 const languageSelect=document.querySelector("#language");
 if(languageSelect)languageSelect.addEventListener("change",refreshTools);
 function localFallback(){
  addBubble(labels[language()].unknown,"bot");
 }
 function showAnswer(question){
  addBubble(question,"user");
  const match=findAnswer(question);
  if(match)addBubble(match[language()]||match.en,"bot");
  else localFallback();
  messages.scrollTop=messages.scrollHeight;
 }
 async function answer(question){
  const value=String(question||"").trim();
  if(!value)return;
  if(value.length>500){addBubble(labels[language()].tooLong,"bot");return;}
  addBubble(value,"user");
  input.value="";
  const match=findAnswer(value);
  if(match){
   addBubble(match[language()]||match.en,"bot");
   messages.scrollTop=messages.scrollHeight;
   return;
  }
  const endpoint=String(config.aiEndpoint||"").trim();
  if(endpoint){
   const pending=addPendingBubble(labels[language()].thinking);
   try{
    const response=await fetch(endpoint,{
     method:"POST",
     headers:{"Content-Type":"application/json"},
     body:JSON.stringify({message:value,language:language()})
    });
    if(!response.ok)throw new Error("Assistant endpoint unavailable");
    const data=await response.json();
    pending.remove();
    addBubble(typeof data.reply==="string"&&data.reply.trim()?data.reply:labels[language()].unknown,"bot");
   }catch(_error){
    pending.remove();
    addBubble(labels[language()].unknown,"bot");
   }
  }else{
   addBubble(labels[language()].unknown,"bot");
  }
  messages.scrollTop=messages.scrollHeight;
 }
 function setOpen(open){
  panel.classList.toggle("open",open);
  panel.setAttribute("aria-hidden",String(!open));
  launch.setAttribute("aria-expanded",String(open));
  if(open){
   input.focus();
   refreshTools();
   if(!messages.dataset.started){
    addBubble(labels[language()].greeting,"bot");
    messages.dataset.started="1";
   }
  }else launch.focus();
 }
 launch.addEventListener("click",()=>setOpen(!panel.classList.contains("open")));
 close?.addEventListener("click",()=>setOpen(false));
 document.addEventListener("keydown",event=>{if(event.key==="Escape"&&panel.classList.contains("open"))setOpen(false)});
 form.addEventListener("submit",event=>{
  event.preventDefault();
  const question=input.value.trim();
  if(question)answer(question);
 });
})();