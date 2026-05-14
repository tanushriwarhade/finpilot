import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.AIzaSyCgyL0o5zbNFMvjK4KelIiz85EM8ZuRe48);

export const model = genAI.getGenerativeModel({
  model: "gemini-1.5-flash",
});