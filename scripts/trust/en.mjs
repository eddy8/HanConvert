export default {
  about: {
    title: "About us - Chinese, Japanese and Korean character tools",
    description: "Learn how JianFan.app grew from a Chinese script converter into a collection of handwriting, pronunciation and worksheet tools, and how to report errors.",
    heading: "About JianFan.app",
    lede: "JianFan comes from the Mandarin words for simplified and traditional Chinese. You can now look up characters, hear them read aloud and print practice sheets. No sign-up or payment is required.",
    sections: {
      origin: ["Convert a passage", "Paste Chinese text on the home page to switch between scripts. Choose regional vocabulary for readers in Taiwan or Hong Kong."],
      study: ["Look up a character", "Draw a character or recognize it in a photo. Listen to the pronunciation, watch the strokes and print a worksheet for later practice."],
      languages: ["Compare readings", "山 is shān in Mandarin, can be read as やま in Japanese and is 산 in Korean. Check the whole word when choosing a reading."],
      review: ["Who maintains the site?", "JianFan.app is independently maintained by its developer. Send a short example to {email} so we can check the result against the original sources."],
      updates: ["Recent updates", "2026-12-13　Chinese handwriting lookup now includes audio, stroke animations, saved characters and embeddable study cards.", "2026-11-25　Added Chinese Zhuyin and image splitting tools."]
    }
  },
  privacy: {
    title: "Privacy statement - Local tools and online recognition",
    description: "See which tools work locally, when photos, strokes or text go to a service, and how to clear saved characters and dictionaries in your browser.",
    heading: "Privacy statement",
    lede: "Text conversion runs in your browser. Photo recognition uploads an image. Keep identity documents, passwords and other sensitive material out of online services.",
    sections: {
      local: ["What stays on my device?", "Script conversion, text extraction from files, image redaction, image splitting and password generation do not upload your content."],
      ocr: ["Photo recognition", "Starting OCR sends the image and filename to JianFan.app for recognition. The browser tries to crop and compress it. A small original file may be sent unchanged. Opening the full text in the Pinyin converter puts it in the URL."],
      handwriting: ["Handwriting", "Chinese, Hanja and Hangul tools match strokes locally first. If no candidate appears or you request online recognition, we forward the current character’s stroke coordinates to a third party. Japanese lookup and the embedded Chinese pad match locally."],
      speech: ["Read aloud", "An online voice may send the selected text to your browser or operating system’s speech provider."],
      storage: ["Clearing saved data", "Preferences, custom dictionaries and saved characters stay in your browser. Remove entries individually or clear site data. A shared card includes the chosen character, without your strokes or saved list."],
      network: ["Loading pages and strokes", "Our servers and content delivery networks (CDNs) may log your IP address, browser details and request path. Stroke requests can include the character or its code."],
      requests: ["Email and privacy requests", "Our email provider processes your address, message and attachments so we can respond. Retention varies by service. To ask about access, correction or deletion, email {email} with the tool and approximate time of use."]
    }
  },
  contact: {
    title: "Contact us - Report an issue or suggest a correction",
    description: "Report a reading, conversion or recognition error, get help using a tool, or contact JianFan.app about accessibility, privacy, teaching or copyright.",
    heading: "Contact us",
    lede: "Tell us which tool you used and what happened. A single word or a short example often gives us enough to investigate.",
    sections: {
      corrections: ["Suggest a correction", "Include the original phrase, the result and what you expected. Keep the context for ambiguous readings. For conversion, include the direction and region."],
      recognition: ["Recognition errors", "Tell us which character you drew and which candidates appeared. For photo errors, include the file type and error message."],
      access: ["Trouble using a tool?", "Include the page address, device, browser and steps. We welcome keyboard and screen reader feedback as well as feature ideas."],
      teaching: ["Classroom use", "For help embedding the writing pad or making worksheets, describe your platform and lesson. Leave out student details."],
      rights: ["Privacy, security and rights", "Include the relevant page or original source. Do not send passwords, IDs, medical records or confidential files."]
    }
  },
  "data-sources": {
    title: "Data sources and credits - Dictionaries and stroke order",
    description: "Check the dictionaries, stroke data and open-source projects behind Chinese, Japanese and Korean tools. Find licenses and learn how to report a correction.",
    heading: "Data sources and credits",
    lede: "Readings and stroke order can vary by word and region. Use the sources below to check a result or review a license.",
    sections: {
      conversion: ["Script conversion", "OpenCC maps characters and phrases across Chinese scripts, regional vocabulary and Japanese character forms. Check translations separately."],
      dictionary: ["Radicals and components", "Character lookup combines Make Me a Hanzi and Unicode Unihan. Component diagrams show shape, not necessarily historical origin."],
      readings: ["Pinyin and vocabulary", "The pinyin-pro library uses context to distinguish háng in 银行 from xíng in 行走. Some study card examples come from ivankra/hsk30."],
      strokes: ["Stroke order", "Chinese animations use Hanzi Writer. Japanese strokes and handwriting patterns use KanjiVG by Ulrich Apel and contributors. Derived patterns retain CC BY-SA 3.0."],
      japanese: ["Japanese kanji", "Our index adapts KANJIDIC2 and KRADFILE by James William Breen and EDRDG under CC BY-SA 4.0. Kuroshiro and Kuromoji help determine word readings."],
      korean: ["Korean Hanja", "Readings and words come from libhangul’s hanja.txt. Name data is a snapshot from the Korean Supreme Court. Check the current official list before registration."],
      handwriting: ["Handwriting", "Chinese and Hanja use HanziLookup. Japanese and Hangul use Kanji Canvas. Joined strokes and stroke order affect the ranking of matches."],
      images: ["Images", "Photo recognition uses remote OCR. Image redaction uses Tesseract.js and MediaPipe locally to suggest regions, and StackBlur for blurring."],
      corrections: ["Licenses and corrections", "Check each project’s terms before reuse. If an entry or credit is wrong, please send us the source."]
    }
  },
  terms: {
    title: "Terms of use - Online tools and classroom materials",
    description: "Read the terms for free use of JianFan.app tools, printable worksheets and embedded cards, including content rights, service limits and third-party resources.",
    heading: "Terms of use",
    lede: "JianFan.app tools are free to use without an account. Only process material you have the right to use.",
    sections: {
      use: ["Classroom use and sharing", "You can share links, print worksheets you create and use the supplied embed code for study cards and writing pads. Keep the source credit visible."],
      rights: ["Content rights", "You retain your rights in your material. Processing it does not grant permission to redistribute third-party images, dictionaries, fonts or code."],
      limits: ["Check the result", "Recognition and conversion can make mistakes. Review formal documents and check exported images for exposed details before sharing."],
      fair: ["Fair use of the service", "Do not bypass usage limits, misuse the APIs or disrupt other users. We may limit requests that interfere with the service."],
      services: ["Availability", "Some tools depend on your browser, network or external services. Keep your originals and save results you need."],
      changes: ["Changes and questions", "We update this page when conditions change. Your statutory rights remain unaffected. For questions, contact {email}."]
    }
  }
};
