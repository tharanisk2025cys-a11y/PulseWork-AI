
const { Pinecone } = require("@pinecone-database/pinecone");

let pinecone = null;
let index = null;

const getPineconeIndex = () => {
  if (index) {
    return index;
  }

  if (!process.env.PINECONE_API_KEY) {
    throw new Error("PINECONE_API_KEY is missing");
  }

  if (!process.env.PINECONE_INDEX_NAME) {
    throw new Error("PINECONE_INDEX_NAME is missing");
  }

  if (!process.env.PINECONE_INDEX_HOST) {
    throw new Error("PINECONE_INDEX_HOST is missing");
  }

  pinecone = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY,
  });

  index = pinecone.index({
    name: process.env.PINECONE_INDEX_NAME,
    host: process.env.PINECONE_INDEX_HOST,
  });

  return index;
};

module.exports = {
  getPineconeIndex,
};
