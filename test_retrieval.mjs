import { retrieveKnowledge } from './server/services/knowledgeRetrieval.mjs';

const testCases = [
  "I've been feeling lonely lately.",
  "I am worried about my career.",
  "I keep getting angry at small things.",
  "I don't know what I am feeling.",
  "My friend stopped talking to me.",
  "I have too much academic pressure.",
  "I just want someone to listen.",
  "I want to understand why I feel this way.",
  "mujhe akela mehsoos ho raha hai", // Loneliness in Hindi
  "What's the weather like today?" // Unrelated
];

testCases.forEach(input => {
  console.log(`\nInput: "${input}"`);
  const results = retrieveKnowledge(input);
  if (results.length > 0) {
    results.forEach(res => {
      console.log(` - [${res.id}] ${res.title}`);
    });
  } else {
    console.log(" - No relevant entries found.");
  }
});
