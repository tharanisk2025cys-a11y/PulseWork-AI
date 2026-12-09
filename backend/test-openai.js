
const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, ".env"),
});

const openai = require("./config/openai");

const testOpenAI = async () => {
  try {
    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-6-luna",
      input: "Write one short sentence describing a project management application.",
      max_output_tokens: 100,
    });

    console.log("OpenAI connection successful!");
    console.log("AI Response:", response.output_text);

  } catch (error) {
    console.error("OpenAI connection failed:");

    console.error(error.message);
  }
};

testOpenAI();
