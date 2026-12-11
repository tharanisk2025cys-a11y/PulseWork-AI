
const { getPineconeIndex } = require("../config/pinecone");
const { randomUUID } = require("crypto");

// Split extracted document text into overlapping chunks.
const chunkText = (text, chunkSize = 3500, overlap = 400) => {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    const chunk = text.slice(start, end).trim();

    if (chunk) {
      chunks.push(chunk);
    }

    if (end === text.length) break;

    start = end - overlap;
  }

  return chunks;
};

// Store chunks using Pinecone integrated embedding.
const storeDocumentChunks = async ({
  text,
  title,
  projectId,
  uploadedBy,
}) => {
  // Initialize Pinecone only when document storage is requested.
  const index = getPineconeIndex();

  const chunks = chunkText(text);

  if (!chunks.length) {
    throw new Error("No document chunks were generated");
  }

  const documentId = randomUUID();

  const records = chunks.map((chunk, chunkIndex) => ({
    _id: `${documentId}-${chunkIndex}`,
    title,
    chunk_text: chunk,

    // Additional fields are filterable metadata.
    documentId,
    projectId: projectId.toString(),
    uploadedBy: uploadedBy.toString(),
    chunkIndex,
  }));

  // Integrated embedding supports batches of up to 96.
  for (let i = 0; i < records.length; i += 96) {
    await index.documents.upsert({
      documents: records.slice(i, i + 96),
    });
  }

  return {
    documentId,
    totalChunks: chunks.length,
  };
};

// Search only within an authorized project.
const retrieveProjectChunks = async ({
  question,
  projectId,
  documentId = null,
  topK = 6,
}) => {
  // Initialize Pinecone only when retrieval is requested.
  const index = getPineconeIndex();

  const filter = {
    projectId: {
      $eq: projectId.toString(),
    },
  };

  if (documentId) {
    filter.documentId = {
      $eq: documentId,
    };
  }

  const results = await index.documents.search({
    scoreBy: [
      {
        type: "embed",
        field: "chunk_text",
        query: question,
      },
    ],
    filter,
    topK,
    includeFields: [
      "title",
      "chunk_text",
      "documentId",
      "projectId",
      "uploadedBy",
      "chunkIndex",
    ],
  });

  return (results.matches || [])
    .map((match) => ({
      title: match.title,
      text: match.chunk_text,
      documentId: match.documentId,
      score: match._score,
    }))
    .filter((item) => item.text);
};

module.exports = {
  chunkText,
  storeDocumentChunks,
  retrieveProjectChunks,
};
