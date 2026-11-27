export const Chatbot = (() => {
  let userName = "";

  const ignoredWords = new Set([
    "a", "an", "the",
    "is", "are", "am", "was", "were",
    "do", "does", "did",
    "can", "could", "would", "will",
    "to", "of", "for", "in", "on",
    "please"
  ]);

  function normalize(message) {
    return String(message)
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/[^\w\s'-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function words(message) {
    return normalize(message).match(/[a-z0-9]+/g) || [];
  }

  // Returns true for an exact word or a one-character typo in longer words.
  function wordsLookSimilar(first, second) {
    if (first === second) return true;
    if (Math.abs(first.length - second.length) > 1) return false;
    if (Math.min(first.length, second.length) < 5) return false;

    let i = 0;
    let j = 0;
    let differences = 0;

    while (i < first.length && j < second.length) {
      if (first[i] === second[j]) {
        i++;
        j++;
      } else {
        differences++;
        if (differences > 1) return false;

        if (first.length > second.length) i++;
        else if (second.length > first.length) j++;
        else {
          i++;
          j++;
        }
      }
    }

    if (i < first.length || j < second.length) differences++;
    return differences <= 1;
  }

  // Matches the useful words in a phrase, in any order.
  // For example, "open website" can match "website open".
  function phraseMatches(message, phrase) {
    const messageWords = words(message).filter(word => !ignoredWords.has(word));
    const phraseWords = words(phrase).filter(word => !ignoredWords.has(word));

    if (phraseWords.length === 0) return false;

    const used = new Set();

    return phraseWords.every(phraseWord => {
      const index = messageWords.findIndex(
        (messageWord, i) =>
          !used.has(i) && wordsLookSimilar(messageWord, phraseWord)
      );

      if (index === -1) return false;
      used.add(index);
      return true;
    });
  }

  function pick(replies) {
    return replies[Math.floor(Math.random() * replies.length)];
  }

  function formatDate(options) {
    return new Intl.DateTimeFormat(undefined, options).format(new Date());
  }

  // Add likely ways people might phrase a request to "phrases".
  // Regexes are useful for patterns that need to capture text, like a name.
  const rules = [
    {
      phrases: ["hello", "hi", "hey", "howdy", "good morning", "good afternoon", "good evening"],
      replies: [
        "Hi! What can I help you with?",
        "Hey! What would you like to do?",
        "Hello! Type “help” to see what I can do."
      ]
    },
    {
      phrases: [
        "who are you", "what are you", "tell me about yourself",
        "are you a person", "are you human", "are you real", "are you an ai",
        "do you have feelings", "do you have a life", "how are you",
        "whatsup", "how's it going", "what's up", "whats up", "how its going"
      ],
      replies: [
        "I’m an AI chatbot, not a person. I don’t have personal experiences.",
        "I’m an AI. I can respond to messages and handle a few programmed tasks."
      ]
    },
    {
      patterns: [
        /^(my name is|call me)\s+([a-z][a-z'-]{0,29})$/,
        /^you can call me\s+([a-z][a-z'-]{0,29})$/
      ],
      reply: match => {
        userName = match[2] || match[1];
        return `Nice to meet you, ${userName}! I’ll remember your name during this session.`;
      }
    },
    {
      phrases: ["what is my name", "what's my name", "do you remember my name"],
      reply: () =>
        userName
          ? `You told me your name is ${userName}.`
          : "You haven’t told me your name in this session. Try “my name is Alex.”"
    },
    {
      phrases: ["flip a coin", "toss a coin", "heads or tails"],
      reply: () => `It landed on ${Math.random() < 0.5 ? "heads" : "tails"}.`
    },
    {
      phrases: ["roll a die", "roll dice", "roll a dice"],
      reply: () => `You rolled a ${Math.floor(Math.random() * 6) + 1}.`
    },
    {
      phrases: [
        "today date", "date today", "what is the date",
        "current date", "what day is it", "today's date", "date"
      ],
      reply: () =>
        `Today is ${formatDate({
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric"
        })}.`
    },
    {
      phrases: ["what time is it", "tell me the time", "current time", "time now", "time"],
      reply: () =>
        `It’s ${formatDate({
          hour: "numeric",
          minute: "2-digit"
        })}.`
    },
    {
      phrases: ["tell me a joke", "make me laugh", "got a joke"],
      replies: [
        "Why did the computer go to the doctor? It had a virus.",
        "Why was the math book sad? It had too many problems.",
        "I tried to organize a hide-and-seek tournament, but good players are hard to find."
      ]
    },
    {
      phrases: ["thanks", "thank you", "much appreciated", "thank"],
      replies: ["You’re welcome!", "Glad I could help.", "Anytime!"]
    },
    {
      phrases: ["sorry", "i apologize", "my apologies"],
      replies: ["No worries.", "That’s okay."]
    },
    {
      phrases: ["bye", "goodbye", "see you", "talk to you later", "cya", "farewell", "later"],
      replies: ["Goodbye!", "See you later!", "Take care!"]
    },
    {
      phrases: ["help", "what can you do", "what do you do", "show commands"],
      replies: [
        "I can tell you the date or time, flip a coin, roll a die, tell a joke, and remember your name during this session."
      ]
    },
    {
      phrases: [
        "open website", "website open", "web search", "websearch",
        "search the web", "search internet", "internet search",
        "browse internet", "browse the internet", "go online"
      ],
      replies: [
        "I can’t browse the internet. Type “help” to see what I can do."
      ]
    },
    {
      patterns: [
        /\b(can you|could you|are you able to)\b/
      ],
      replies: [
        "I can’t do that here. Type “help” to see what I can do."
      ]
    }
  ];

  function getResponse(message) {
    if (typeof message !== "string" || !message.trim()) {
      return "Your message looks empty. Please type something.";
    }

    const text = normalize(message);

    for (const rule of rules) {
      if (rule.patterns) {
        for (const pattern of rule.patterns) {
          const match = text.match(pattern);
          if (match) return rule.reply(match, text);
        }
      }

      if (rule.phrases) {
        for (const phrase of rule.phrases) {
          if (phraseMatches(text, phrase)) {
            return rule.reply
              ? rule.reply(null, text)
              : pick(rule.replies);
          }
        }
      }
    }

    return pick([
      "I don’t know how to answer that yet.",
      "I didn’t catch that. Type “help” to see what I can do.",
      "I’m not sure what you mean."
    ]);
  }

  return {
    getResponse,

    getResponseAsync(message, delayMs = 300) {
      return new Promise(resolve => {
        setTimeout(() => resolve(getResponse(message)), delayMs);
      });
    },

    reset() {
      userName = "";
    }
  };
})();
