
const { Pinecone } = require("@pinecone-database/pinecone");

if (!process.env.PINECONE_API_KEY) {
  throw new Error("PINECONE_API_KEY is missing from backend .env");
}

if (!process.env.PINECONE_INDEX_NAME) {
  throw new Error("PINECONE_INDEX_NAME is missing from backend .env");
}

if (!process.env.PINECONE_INDEX_HOST) {
  throw new Error("PINECONE_INDEX_HOST is missing from backend .env");
}

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

const index = pinecone.index({
  name: process.env.PINECONE_INDEX_NAME,
  host: process.env.PINECONE_INDEX_HOST,
});

module.exports = { pinecone, index };
