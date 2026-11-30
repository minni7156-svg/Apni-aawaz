// Apni Aawaz prototype: browser speech input + speech output + safe demo responses.
const languageSelect = document.getElementById("language");
const questionBox = document.getElementById("question");
const micButton = document.getElementById("micButton");
const askButton = document.getElementById("askButton");
const speakButton = document.getElementById("speakButton");
const statusText = document.getElementById("status");
const answerBox = document.getElementById("answer");

let latestAnswer = "";
let recognition = null;

const languageNames = {
  "hi-IN": "Hindi",
  "en-IN": "English",
  "bn-IN": "Bengali",
  "ta-IN": "Tamil",
  "te-IN": "Telugu",
  "mai-IN": "Maithili",
  "pah-IN": "Pahadi"
};

function setStatus(message) {
  statusText.textContent = message;
}

function showAnswer(message) {
  latestAnswer = message;
  answerBox.textContent = message;
  speakButton.disabled = false;
}

function getDemoAnswer(question, language) {
  const text = question.toLowerCase();

  // These are intentionally general guidance responses, not official eligibility decisions.
  const asksDocuments =
    text.includes("document") ||
    text.includes("दस्तावेज") ||
    text.includes("कागज") ||
    text.includes("papers") ||
    text.includes("প্রমাণপত্র");

  const asksEligibility =
    text.includes("eligib") ||
    text.includes(" पात्र") ||
    text.includes("योग्यता") ||
    text.includes("যোগ্য");

  const asksNetwork =
    text.includes("internet") ||
    text.includes("network") ||
    text.includes("नेटवर्क") ||
    text.includes("offline");

  if (language === "hi-IN") {
    if (asksDocuments) {
      return "किस योजना के लिए दस्तावेज़ चाहिए, यह योजना और राज्य पर निर्भर करता है। आम तौर पर पहचान, पता, आय या काम से जुड़े प्रमाण मांगे जा सकते हैं। यह पूरी सूची नहीं है। कृपया योजना का नाम बताएं और आधिकारिक विभाग या नज़दीकी सेवा केंद्र से सही सूची की पुष्टि करें।";
    }
    if (asksEligibility) {
      return "पात्रता हर सरकारी योजना में अलग होती है। सही जानकारी देने के लिए योजना का नाम और आपका राज्य जानना ज़रूरी है। कृपया आधार नंबर, बैंक विवरण या कोई निजी जानकारी साझा न करें। आधिकारिक विभाग से अंतिम पुष्टि करें।";
    }
    if (asksNetwork) {
      return "कमज़ोर नेटवर्क में आप अपना सवाल लिखकर पूछ सकते हैं। इस प्रोटोटाइप में कुछ जवाब स्थानीय रूप से दिखते हैं, लेकिन आवाज़ पहचानने के लिए ब्राउज़र को इंटरनेट की ज़रूरत पड़ सकती है।";
    }
    return "मैं सरकारी योजनाओं की पात्रता और दस्तावेज़ समझने में मदद कर सकता हूँ। कृपया योजना का नाम बताएं और अपना सवाल थोड़ा स्पष्ट करें।";
  }

  if (language === "en-IN") {
    if (asksDocuments) {
      return "Documents depend on the specific scheme and state. Commonly requested categories may include identity, address, income or work-related proof, but this is not an official checklist. Tell me the scheme name, then verify the exact list with the official department or a nearby service centre.";
    }
    if (asksEligibility) {
      return "Eligibility rules differ by scheme. Please tell me the scheme name and state so I can guide you. Do not share Aadhaar numbers, bank details or other private information here. Confirm final eligibility with the official department.";
    }
    if (asksNetwork) {
      return "If the network is weak, try typing your question. Some demo answers are available locally, but browser speech recognition may still need an internet connection.";
    }
    return "I can help explain scheme eligibility and document requirements. Please mention the scheme name and ask one clear question.";
  }

  if (language === "bn-IN") {
    return "কোন নথি লাগবে তা নির্দিষ্ট প্রকল্প ও রাজ্যের উপর নির্ভর করে। প্রকল্পের নাম বলুন। সঠিক তালিকার জন্য সরকারি দপ্তর বা নিকটবর্তী পরিষেবা কেন্দ্রে যাচাই করুন। এখানে আধার নম্বর বা ব্যাঙ্কের তথ্য দেবেন না।";
  }

  if (language === "ta-IN") {
    return "தேவையான ஆவணங்கள் திட்டம் மற்றும் மாநிலத்தைப் பொறுத்து மாறும். திட்டத்தின் பெயரைச் சொல்லுங்கள். சரியான பட்டியலை அதிகாரப்பூர்வ அலுவலகத்தில் உறுதிப்படுத்துங்கள். ஆதார் எண் அல்லது வங்கி விவரங்களை இங்கே பகிர வேண்டாம்.";
  }

  if (language === "te-IN") {
    return "అవసరమైన పత్రాలు పథకం మరియు రాష్ట్రాన్ని బట్టి మారుతాయి. పథకం పేరు చెప్పండి. ఖచ్చితమైన జాబితాను అధికారిక కార్యాలయంలో నిర్ధారించండి. ఆధార్ నంబర్ లేదా బ్యాంక్ వివరాలను ఇక్కడ పంచుకోవద్దు.";
  }

  return "Please tell me the scheme name. Requirements vary by scheme and state. Confirm the official document list with the relevant department or service centre. Do not share private identity or banking details.";
}

function askApniAawaz() {
  const question = questionBox.value.trim();
  const language = languageSelect.value;

  if (!question) {
    setStatus("Please speak or type a question first.");
    questionBox.focus();
    return;
  }

  setStatus("Preparing a demo response...");
  const response = getDemoAnswer(question, language);
  showAnswer(response);
  setStatus("Demo answer ready. Check the official source before acting on scheme information.");
}

function startListening() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    setStatus("Speech recognition is not available in this browser. Please type your question instead.");
    return;
  }

  try {
    recognition = new SpeechRecognition();
    recognition.lang = languageSelect.value;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    micButton.disabled = true;
    setStatus("Listening... Speak clearly after the prompt.");

    recognition.onresult = function(event) {
      const spokenText = event.results[0][0].transcript;
      questionBox.value = spokenText;
      setStatus("I heard: " + spokenText + ". Tap Ask Apni Aawaz to continue.");
    };

    recognition.onerror = function(event) {
      const messages = {
        "not-allowed": "Microphone permission was blocked. Allow microphone access or type your question.",
        "no-speech": "I could not hear speech. Try again in a quieter place.",
        "network": "Speech recognition needs a working connection here. Check your network or type your question.",
        "audio-capture": "No microphone was found. Check your device microphone or type your question."
      };
      setStatus(messages[event.error] || "Speech recognition had a problem. Please type your question or try again.");
    };

    recognition.onend = function() {
      micButton.disabled = false;
    };

    recognition.start();
  } catch (error) {
    micButton.disabled = false;
    setStatus("Could not start the microphone. Please type your question and try again.");
  }
}

function speakAnswer() {
  if (!latestAnswer) return;

  if (!("speechSynthesis" in window)) {
    setStatus("Spoken playback is not supported in this browser. Read the answer on screen.");
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(latestAnswer);
  utterance.lang = languageSelect.value;
  utterance.rate = 0.9;
  utterance.onstart = function() {
    setStatus("Reading the answer aloud...");
  };
  utterance.onend = function() {
    setStatus("Answer playback finished.");
  };
  utterance.onerror = function() {
    setStatus("Spoken playback is unavailable. You can still read the answer.");
  };
  window.speechSynthesis.speak(utterance);
}

micButton.addEventListener("click", startListening);
askButton.addEventListener("click", askApniAawaz);
speakButton.addEventListener("click", speakAnswer);

languageSelect.addEventListener("change", function() {
  const chosen = languageSelect.options[languageSelect.selectedIndex].text;
  setStatus("Selected language: " + chosen + ". Speech support depends on your browser.");
});

questionBox.addEventListener("keydown", function(event) {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    askApniAawaz();
  }
});

window.addEventListener("offline", function() {
  setStatus("You appear to be offline. You can type a question and use the built-in demo responses.");
});

window.addEventListener("online", function() {
  setStatus("Connection restored. You can try voice input again.");
});
