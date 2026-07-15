import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import officeParser from "officeparser";
import AdmZip from "adm-zip";

dotenv.config();

const app = express();
const PORT = 3000;

// Helper to determine if a MIME type is natively supported by Gemini multimodal input
function isGeminiSupportedMimeType(mimeType: string): boolean {
  if (!mimeType) return false;
  const mt = mimeType.toLowerCase();
  
  // PDF
  if (mt === "application/pdf") return true;
  
  // Images
  if (
    mt === "image/png" ||
    mt === "image/jpeg" ||
    mt === "image/jpg" ||
    mt === "image/webp" ||
    mt === "image/heic" ||
    mt === "image/heif"
  ) {
    return true;
  }
  
  // Audio
  if (
    mt === "audio/wav" ||
    mt === "audio/mp3" ||
    mt === "audio/mpeg" ||
    mt === "audio/ogg" ||
    mt === "audio/aac" ||
    mt === "audio/flac" ||
    mt === "audio/webm"
  ) {
    return true;
  }
  
  // Video
  if (
    mt === "video/mp4" ||
    mt === "video/webm" ||
    mt === "video/quicktime" ||
    mt === "video/mpeg"
  ) {
    return true;
  }

  // Text
  if (
    mt.startsWith("text/") ||
    mt === "application/json" ||
    mt === "application/javascript"
  ) {
    return true;
  }

  return false;
}

// Helper to wrap callback-based officeParser.parseOffice into a Promise
function parseOfficePromise(buffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      officeParser.parseOffice(buffer, (data: any, err: any) => {
        if (err) {
          reject(err);
        } else {
          resolve(data || "");
        }
      });
    } catch (err) {
      reject(err);
    }
  });
}

// Custom PPTX Parser to extract text slide-by-slide, along with Speaker Notes for deep analysis!
function parsePptx(buffer: Buffer): string {
  try {
    const zip = new AdmZip(buffer);
    const entries = zip.getEntries();
    
    // Find slide XML files in the ppt/slides/ folder
    const slideEntries = entries.filter(e => e.entryName.match(/^ppt\/slides\/slide\d+\.xml$/));
    
    // Sort slide entries numerically (slide1.xml, slide2.xml, ..., slide10.xml, etc.)
    slideEntries.sort((a, b) => {
      const numA = parseInt(a.entryName.match(/\d+/)![0], 10);
      const numB = parseInt(b.entryName.match(/\d+/)![0], 10);
      return numA - numB;
    });

    if (slideEntries.length === 0) {
      throw new Error("No slide XML entries found in PPTX. Trying fallback parser.");
    }

    let fullPresentationText = "";
    
    // Extract notes slide mappings to map notes to slides
    // In PPTX, notes slides are usually ppt/notesSlides/notesSlideN.xml
    // They are often numbered similarly, though slide relationships (rels) are the official way.
    // A highly robust fallback is mapping notesSlideN.xml or looking for notes slides.
    const notesEntries = entries.filter(e => e.entryName.match(/^ppt\/notesSlides\/notesSlide\d+\.xml$/));

    slideEntries.forEach((slideEntry, index) => {
      const slideNum = index + 1;
      const xmlText = slideEntry.getData().toString("utf8");
      
      // Extract all text inside <a:t> tags
      const textMatches = xmlText.match(/<a:t\b[^>]*>(.*?)<\/a:t>/g) || [];
      const slideParagraphs: string[] = [];
      
      textMatches.forEach(match => {
        // Strip the tags to get raw inner text
        const textContent = match.replace(/<a:t\b[^>]*>|<\/a:t>/g, "");
        // Decode common XML entities
        const decoded = textContent
          .replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/&apos;/g, "'");
        if (decoded.trim()) {
          slideParagraphs.push(decoded.trim());
        }
      });

      // Try to find matching speaker notes for this slide
      let speakerNotes = "";
      // Map notesSlide dynamically: either ppt/notesSlides/notesSlide[slideNum].xml or notesSlide[index+1].xml
      const notesEntry = notesEntries.find(e => {
        const numMatch = e.entryName.match(/\d+/);
        return numMatch && parseInt(numMatch[0], 10) === slideNum;
      }) || entries.find(e => e.entryName === `ppt/notesSlides/notesSlide${slideNum}.xml`);

      if (notesEntry) {
        const notesXml = notesEntry.getData().toString("utf8");
        const notesMatches = notesXml.match(/<a:t\b[^>]*>(.*?)<\/a:t>/g) || [];
        const notesParagraphs: string[] = [];
        notesMatches.forEach(match => {
          const textContent = match.replace(/<a:t\b[^>]*>|<\/a:t>/g, "");
          const decoded = textContent
            .replace(/&amp;/g, "&")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .replace(/&apos;/g, "'");
          if (decoded.trim()) {
            notesParagraphs.push(decoded.trim());
          }
        });
        if (notesParagraphs.length > 0) {
          speakerNotes = notesParagraphs.join("\n");
        }
      }

      // Format slide layout beautifully for Gemini prompting
      fullPresentationText += `\n=========================================\n`;
      fullPresentationText += `SLIDE ${slideNum}\n`;
      fullPresentationText += `=========================================\n`;
      
      if (slideParagraphs.length > 0) {
        // First paragraph is usually the title in standard layout structures
        const titleCandidate = slideParagraphs[0];
        fullPresentationText += `[Slide Title]: ${titleCandidate}\n\n`;
        
        if (slideParagraphs.length > 1) {
          fullPresentationText += `[Slide Content Bullet Points]:\n`;
          slideParagraphs.slice(1).forEach(p => {
            fullPresentationText += `• ${p}\n`;
          });
        }
      } else {
        fullPresentationText += `[Slide is empty or contains only graphical diagrams/images]\n`;
      }

      if (speakerNotes) {
        fullPresentationText += `\n[Speaker Notes / Explanatory Text]:\n${speakerNotes}\n`;
      }
      
      fullPresentationText += `\n`;
    });

    return fullPresentationText;
  } catch (error) {
    console.error("Slide-by-slide PPTX parsing failed:", error);
    throw error;
  }
}

// Increase payload limit for file base64 uploads
app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ limit: "100mb", extended: true }));

// Initialize Gemini SDK safely
let ai: GoogleGenAI | null = null;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  } else {
    console.warn("WARNING: GEMINI_API_KEY environment variable is not defined.");
  }
} catch (error) {
  console.error("Failed to initialize GoogleGenAI:", error);
}

// Help helper to get Gemini instance or throw error
function getAi(): GoogleGenAI {
  if (!ai) {
    throw new Error("Gemini API key is not configured. Please configure it in Settings > Secrets.");
  }
  return ai;
}

// Robust fallback calling wrapper to handle high demand 503/UNAVAILABLE errors
async function generateContentWithFallback(params: {
  contents: any;
  config?: any;
}) {
  const gemini = getAi();
  
  try {
    // Try primary model first (gemini-3.5-flash)
    return await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      ...params,
    });
  } catch (error: any) {
    console.warn("Primary model 'gemini-3.5-flash' failed, checking fallback options:", error.message || error);
    
    // Always attempt fallback to gemini-3.1-flash-lite to ensure maximum uptime
    console.warn("Attempting fallback to 'gemini-3.1-flash-lite'...");
    try {
      return await gemini.models.generateContent({
        model: "gemini-3.1-flash-lite",
        ...params,
      });
    } catch (fallbackError: any) {
      console.warn("Fallback to 'gemini-3.1-flash-lite' failed, trying 'gemini-3.1-pro-preview':", fallbackError.message || fallbackError);
      try {
        return await gemini.models.generateContent({
          model: "gemini-3.1-pro-preview",
          ...params,
        });
      } catch (finalError: any) {
        console.error("All Gemini models failed to generate content:", finalError);
        throw error; // Throw the original error so the user gets the correct primary context
      }
    }
  }
}

// API Route: Explain / Q&A
app.post("/api/study/explain", async (req, res) => {
  try {
    const { courseName, question, chatHistory, files } = req.body;
    
    if (!question) {
      return res.status(400).json({ error: "Question is required." });
    }

    // Construct the contents structure for multi-turn conversations
    const contents: any[] = [];

    // Prepend files context as a solid ground truth in the first turn
    if (files && files.length > 0) {
      const fileParts: any[] = [];
      fileParts.push({ text: `The student is studying the course: "${courseName || "General Studies"}". Here are the uploaded course materials for reference:\n\n` });
      
      for (const file of files) {
        if (file.text) {
          fileParts.push({ text: `\n--- START OF FILE [${file.category.toUpperCase()}]: ${file.name} ---\n${file.text}\n--- END OF FILE ---\n` });
        } else if (file.base64 && isGeminiSupportedMimeType(file.type || "")) {
          fileParts.push({
            inlineData: {
              mimeType: file.type || "application/octet-stream",
              data: file.base64,
            }
          });
          fileParts.push({ text: `\n[Reference Material - Category: ${file.category}, Name: ${file.name}]\n` });
        } else if (file.base64) {
          fileParts.push({ text: `\n[Reference Material: ${file.name} (File content is complex or has not finished indexing. It is referenced as contextual material.)]\n` });
        }
      }
      
      fileParts.push({ text: "\nPlease read and analyze these study materials. I will now ask questions about them." });
      
      contents.push({
        role: "user",
        parts: fileParts,
      });

      contents.push({
        role: "model",
        parts: [{ text: `I have analyzed your course materials for "${courseName || "General Studies"}". I am ready to explain concepts, answer questions, and help you study. What can I help you with?` }],
      });
    }

    // Map existing chat history
    if (chatHistory && chatHistory.length > 0) {
      for (const msg of chatHistory) {
        contents.push({
          role: msg.role === "assistant" ? "model" : "user",
          parts: [{ text: msg.content }],
        });
      }
    }

    // Add current question as the latest turn
    contents.push({
      role: "user",
      parts: [{ text: question }],
    });

    const systemInstruction = `You are a world-class academic tutor and study companion. 
The student is studying the course: "${courseName || "General Studies"}".
Always refer to the provided course documents to give context-aware explanations.
Help the student understand the materials, answer questions, explain concepts clearly, provide step-by-step solutions, and encourage active learning.
If a question is unrelated to the course or studying, politely guide the student back to their study topic.
Format your responses using clean Markdown with bold headings, lists, and code blocks where appropriate.`;

    const response = await generateContentWithFallback({
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    return res.json({ text: response.text });
  } catch (error: any) {
    console.error("Explain endpoint error:", error);
    return res.status(500).json({ error: error.message || "An error occurred during explanations." });
  }
});

// API Route: Summarize
app.post("/api/study/summarize", async (req, res) => {
  try {
    const { courseName, courseDescription, files } = req.body;

    const contentsParts: any[] = [];

    if (files && files.length > 0) {
      contentsParts.push({ text: `Analyze the uploaded files for the course "${courseName || "General Studies"}" and generate a highly organized, comprehensive study summary containing an overview, key terms/concepts, equations/formulae/key historical rules (if applicable), and active recall flashcards.\n\nHere are the files:\n` });

      for (const file of files) {
        if (file.text) {
          contentsParts.push({ text: `\n--- START OF FILE [${file.category.toUpperCase()}]: ${file.name} ---\n${file.text}\n--- END OF FILE ---\n` });
        } else if (file.base64 && isGeminiSupportedMimeType(file.type || "")) {
          contentsParts.push({
            inlineData: {
              mimeType: file.type || "application/octet-stream",
              data: file.base64,
            }
          });
          contentsParts.push({ text: `\n[Reference Material - Category: ${file.category}, Name: ${file.name}]\n` });
        } else if (file.base64) {
          contentsParts.push({ text: `\n[Reference Material: ${file.name} (File content is complex or has not finished indexing. It is referenced as contextual material.)]\n` });
        }
      }
    } else {
      contentsParts.push({ text: `Generate a highly organized, comprehensive study summary for the academic course "${courseName || "General Studies"}".
Course Description: "${courseDescription || "No description provided."}".
Generate a highly organized study deck with a 2-3 sentence overview of this subject, key terms/concepts, typical formulas/equations or core rules of this field of study, and active recall study flashcards.` });
    }

    contentsParts.push({ text: "\nPlease format the output as a JSON object matching the requested schema." });

    const systemInstruction = `You are an expert study summary generator. Your goal is to extract the most critical academic value from the uploaded files or from the academic course details.
Extract deep concepts, definitions, and practical examples.
Identify any formulas, equations, or structural rules.
Create high-quality active recall study flashcards.`;

    const response = await generateContentWithFallback({
      contents: { parts: contentsParts },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overview: {
              type: Type.STRING,
              description: "A 2-3 sentence high-level overview of the course material."
            },
            concepts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING, description: "The name of the key concept or term." },
                  definition: { type: Type.STRING, description: "A clear, student-friendly definition." },
                  example: { type: Type.STRING, description: "A concrete example or application of the concept." }
                },
                required: ["term", "definition", "example"]
              },
              description: "A list of the 5-10 most important concepts or terms found in the material."
            },
            formulaeOrRules: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Name of the formula, equation, theorem, or core rule." },
                  details: { type: Type.STRING, description: "The formula expression or details of the rule." },
                  useCase: { type: Type.STRING, description: "When and how to use it." }
                },
                required: ["name", "details", "useCase"]
              },
              description: "Any equations, formulas, laws, theorems, or key rules. Leave empty if none apply."
            },
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING, description: "A highly relevant question for active recall." },
                  answer: { type: Type.STRING, description: "The detailed, accurate answer to the question." }
                },
                required: ["question", "answer"]
              },
              description: "8-12 high-quality study flashcards for active recall study."
            }
          },
          required: ["overview", "concepts", "formulaeOrRules", "flashcards"]
        },
        temperature: 0.3,
      },
    });

    const parsedData = JSON.parse(response.text || "{}");
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Summarize endpoint error:", error);
    return res.status(500).json({ error: error.message || "An error occurred during summarization." });
  }
});

// API Route: Extract text from uploaded document (PDF/Image) using Gemini or local office parser
app.post("/api/study/extract-text", async (req, res) => {
  try {
    const { file } = req.body;
    if (!file || !file.base64) {
      return res.status(400).json({ error: "File with base64 data is required." });
    }

    const mimeType = file.type || "application/octet-stream";
    const fileName = file.name || "";
    const fileExtension = fileName ? fileName.substring(fileName.lastIndexOf(".")).toLowerCase() : "";

    // 1. If it's a Microsoft Office or OpenOffice document format, parse it locally on the server using officeparser or our custom PPTX parser
    if (
      mimeType.includes("officedocument") ||
      mimeType.includes("ms-powerpoint") ||
      mimeType.includes("ms-excel") ||
      mimeType.includes("msword") ||
      fileExtension === ".pptx" ||
      fileExtension === ".docx" ||
      fileExtension === ".xlsx" ||
      fileExtension === ".doc" ||
      fileExtension === ".xls" ||
      fileExtension === ".ppt"
    ) {
      console.log(`Extracting text locally from Office document: ${fileName} (${mimeType})`);
      try {
        const buffer = Buffer.from(file.base64, "base64");
        let extractedText = "";

        // Use our high-fidelity, slide-by-slide and speaker notes parser for PPTX!
        if (fileExtension === ".pptx" || mimeType.includes("presentationml.presentation")) {
          console.log(`Using custom high-fidelity slide-by-slide and speaker notes PPTX parser for "${fileName}"`);
          try {
            extractedText = parsePptx(buffer);
            console.log(`Custom PPTX slide-by-slide parsing succeeded! Character count: ${extractedText.length}`);
          } catch (pptxError) {
            console.warn(`Custom PPTX parser failed, falling back to officeparser:`, pptxError);
            extractedText = await parseOfficePromise(buffer);
          }
        } else {
          extractedText = await parseOfficePromise(buffer);
        }

        console.log(`Local office extraction succeeded for "${fileName}". Characters extracted: ${extractedText?.length || 0}`);
        return res.json({ text: extractedText || "" });
      } catch (err: any) {
        console.error(`Local office parser failed for "${fileName}":`, err);
        // Do not crash the upload! Return a graceful, detailed notice so the user can still use the file contextual metadata.
        return res.json({ 
          text: `[Study Guide - File: ${fileName}]\n\nUnable to extract exact slide text. The file has been successfully uploaded as metadata for contextual course mapping.` 
        });
      }
    }

    // 2. If it's a Gemini-supported MIME type (PDF, Images), we use Gemini to transcribe and OCR
    if (isGeminiSupportedMimeType(mimeType)) {
      console.log(`Calling Gemini API to extract text via OCR from: ${fileName} (${mimeType})`);
      const response = await generateContentWithFallback({
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType,
                data: file.base64,
              }
            },
            {
              text: "Please read this document carefully. Perform high-accuracy text extraction and optical character recognition (OCR) on all pages or sections of this document. Extract all headings, subheadings, paragraphs, bullet points, data tables, list items, and mathematical formulas or rules where present. Return the fully extracted clean plain text as markdown. Do not summarize, truncate, or omit details. Do not include any chat preamble, markdown code fence blocks like ```markdown, or conversational responses. Start directly with the extracted text."
            }
          ]
        },
      });

      const extractedText = response.text || "";
      return res.json({ text: extractedText });
    }

    // 3. For any other unknown/unsupported file types, return a polite fallback text block so the client registers the file successfully
    console.log(`Unknown/Unsupported MIME type for Gemini OCR: ${mimeType}. Returning structured placeholder text.`);
    return res.json({
      text: `[Course Reference - File: ${fileName}]\n\nThis file was successfully uploaded to your workspace database for reference.`
    });

  } catch (error: any) {
    console.error("Text extraction endpoint error:", error);
    return res.status(500).json({ error: error.message || "An error occurred during text extraction." });
  }
});

// API Route: Quiz Generator
app.post("/api/study/quiz", async (req, res) => {
  try {
    const { courseName, courseDescription, files, quizLength, difficulty, quizType } = req.body;
    const typeOfQuiz = quizType || "multiple-choice";

    const contentsParts: any[] = [];

    if (files && files.length > 0) {
      if (typeOfQuiz === "typed") {
        contentsParts.push({ text: `Generate a short-answer typed practice quiz (where students must type their exact answer) for the course "${courseName || "General Studies"}" based strictly on the following course materials.
Difficulty: ${difficulty || "medium"}.
Create exactly ${quizLength || 5} questions. For each question, the student will type their answer. Leave the options array empty. You must provide the expected correct answer word or short phrase in 'correctAnswerText'.\n\nHere are the files:\n` });
      } else {
        contentsParts.push({ text: `Generate a multiple choice practice quiz for the course "${courseName || "General Studies"}" based strictly on the following course materials.
Difficulty: ${difficulty || "medium"}.
Create exactly ${quizLength || 5} questions. Each question must have exactly 4 choices and 1 correct answer index (0-based).\n\nHere are the files:\n` });
      }

      for (const file of files) {
        if (file.text) {
          contentsParts.push({ text: `\n--- START OF FILE [${file.category.toUpperCase()}]: ${file.name} ---\n${file.text}\n--- END OF FILE ---\n` });
        } else if (file.base64 && isGeminiSupportedMimeType(file.type || "")) {
          contentsParts.push({
            inlineData: {
              mimeType: file.type || "application/octet-stream",
              data: file.base64,
            }
          });
          contentsParts.push({ text: `\n[Reference Material - Category: ${file.category}, Name: ${file.name}]\n` });
        } else if (file.base64) {
          contentsParts.push({ text: `\n[Reference Material: ${file.name} (File content is complex or has not finished indexing. It is referenced as contextual material.)]\n` });
        }
      }
    } else {
      if (typeOfQuiz === "typed") {
        contentsParts.push({ text: `Generate a short-answer typed practice quiz (where students must type their exact answer) for the course "${courseName || "General Studies"}" (Course Description: "${courseDescription || "No description provided."}") based on typical academic materials for this subject.
Difficulty: ${difficulty || "medium"}.
Create exactly ${quizLength || 5} questions. For each question, the student will type their answer. Leave the options array empty. You must provide the expected correct answer word or short phrase in 'correctAnswerText'.` });
      } else {
        contentsParts.push({ text: `Generate a multiple choice practice quiz for the course "${courseName || "General Studies"}" (Course Description: "${courseDescription || "No description provided."}") based on typical academic materials for this subject.
Difficulty: ${difficulty || "medium"}.
Create exactly ${quizLength || 5} questions. Each question must have exactly 4 choices and 1 correct answer index (0-based).` });
      }
    }

    contentsParts.push({ text: "\nPlease format the output as a JSON array matching the requested schema." });

    const systemInstruction = typeOfQuiz === "typed" 
      ? `You are a professional educational assessor. Your goal is to create highly educational, accurate typed short-answer questions that assess conceptual understanding, factual recall, and problem-solving.
The student will type their answer. The correct answer must be a single concise word, term, number, or short phrase. Put the exact correct answer in 'correctAnswerText' and make 'options' an empty array.
Include constructive explanations for every question so that the student learns even if they make a mistake.`
      : `You are a professional educational assessor. Your goal is to create highly educational, accurate multiple-choice practice questions that assess conceptual understanding, factual recall, and problem-solving.
Include constructive explanations for every question so that the student learns even if they select an incorrect answer.`;

    const response = await generateContentWithFallback({
      contents: { parts: contentsParts },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING, description: "The type of question: either 'multiple-choice' or 'typed'." },
              question: { type: Type.STRING, description: "The quiz question content." },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "For multiple choice: exactly 4 options to choose from. For typed: leave as empty array []."
              },
              correctAnswerIndex: { type: Type.INTEGER, description: "For multiple choice: index of correct option (0, 1, 2, or 3). For typed: set to -1." },
              correctAnswerText: { type: Type.STRING, description: "For typed: the correct exact word, term, or short phrase. For multiple choice: optional correct text." },
              explanation: { type: Type.STRING, description: "A clear, helpful explanation of why the answer is correct." }
            },
            required: ["type", "question", "options", "correctAnswerIndex", "correctAnswerText", "explanation"]
          }
        },
        temperature: 0.5,
      },
    });

    const parsedData = JSON.parse(response.text || "[]");
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Quiz generator endpoint error:", error);
    return res.status(500).json({ error: error.message || "An error occurred during quiz generation." });
  }
});

// API Route: AI Study Lab
app.post("/api/study/ai-lab", async (req, res) => {
  try {
    const { courseName, taskType, input, files, targetLanguage, explanationStyle, image } = req.body;
    
    // Choose the appropriate Gemini model according to complexity
    let modelName = "gemini-3.5-flash"; // Default
    let systemInstruction = "";
    let promptText = "";
    let useParts = false;
    let partsArray: any[] = [];

    // Build grounding file text if files are selected
    let fileContext = "";
    if (files && files.length > 0) {
      fileContext = "Here are the selected study materials as reference context:\n\n";
      for (const file of files) {
        if (file.text) {
          fileContext += `\n--- START OF FILE [${file.category.toUpperCase()}]: ${file.name} ---\n${file.text}\n--- END OF FILE ---\n`;
        }
      }
    }

    if (taskType === "simplify") {
      modelName = "gemini-3.5-flash"; // High-performance text model
      systemInstruction = `You are a world-class educational simplifier and explainer. Your job is to break down highly complex, advanced, or technical academic topics into extremely accessible and easily digestible explanations.
Metaphors, and concrete definitions.
Explain step-by-step so that any student can understand.
Adapt your explanation format to the requested style:
- "eli5": Explain Like I'm 5 years old (use funny, clear everyday analogies).
- "metaphor": Highlight a solid conceptual visual metaphor.
- "academic": A structured, step-by-step master academic breakdown.`;
      
      promptText = `${fileContext}\n\nTask: Simplify and deconstruct the following concept or text snippet: "${input || "general coursework concepts"}".
Explanation Style Selected: "${explanationStyle || "eli5"}".
Please provide a highly interactive, beautiful markdown explanation following this style. Use headers, bullet points, and code blocks as appropriate. Include a short 'Check Your Understanding' question at the end!`;
    } 
    else if (taskType === "gap-analysis") {
      modelName = "gemini-3.5-flash"; // High-performance text model
      systemInstruction = `You are an expert academic curriculum auditor. Your job is to analyze study documents or course specifications, identify missing prerequisite concepts, find holes or conceptual gaps in the material, and outline a step-by-step personalized master study planner to ensure full subject mastery.`;
      
      promptText = `${fileContext}\n\nTask: Analyze the uploaded files or course context. Look for potential conceptual gaps or logical jumps that are hard for a student.
Custom request details: "${input || "None"}".
Please output a beautiful markdown analysis of:
1. **Prerequisite Check**: Concepts the student needs to know first.
2. **Identified Conceptual Gaps**: Potential blindspots in these study files.
3. **Master Study Schedule**: A day-by-step (Day 1 to Day 5) study calendar to master this content.
4. **Suggested Extension Topics**: Topics not covered in the documents but essential for exams.`;
    } 
    else if (taskType === "study-guide") {
      modelName = "gemini-3.5-flash"; // General text generation
      systemInstruction = `You are a high-level exam prep designer. Your job is to generate custom study guides, practice essay prompts, focus checklists, and exam-level challenge questions based on course files to help students prepare for high-stakes tests.`;
      
      promptText = `${fileContext}\n\nTask: Generate an exam preparation toolkit.
Custom instructions: "${input || "None"}".
Please generate:
1. **Focus Checklist**: High-yield core terms and topics to review.
2. **3 Academic Essay / Practice Prompts**: Thought-provoking prompts for open-ended response practice.
3. **5 High-Yield Challenge Questions**: Hard exam-level questions (with answers hidden behind beautiful spoiler structures or clearly separated) to test mastery.`;
    } 
    else if (taskType === "translate") {
      modelName = "gemini-3.5-flash"; // Fast & reliable translation
      systemInstruction = `You are an expert academic translator. Your job is to translate complex academic content or textbook notes into the requested target language swiftly while perfectly preserving technical jargon, mathematical terms, structure, and academic formatting.`;
      
      promptText = `${fileContext}\n\nTask: Translate the following student-provided notes, concept summaries, or details into the target language.
Target Language: "${targetLanguage || "English"}".
Text to translate:
"${input || "Please translate the grounding files or summaries."}"
Return ONLY the translated content with pristine markdown formatting. Do not add any conversational intro or outro.`;
    }
    else if (taskType === "analyze-image") {
      modelName = "gemini-3.1-pro-preview"; // Under strict instruction to use gemini-3.1-pro-preview
      systemInstruction = `You are an expert academic image analyzer. Your job is to analyze educational diagrams, charts, graphs, textbook pictures, slides, or written questions in detail.
Explain any concepts, formulas, processes, or structures depicted in the image.
Provide clear, step-by-step academic explanations and break down equations or logic models.
Use clean markdown to format your response with helpful subheadings, bullet points, and equations.`;

      const defaultPrompt = "Please analyze this image, explain its key academic concepts, structures, or equations, and summarize its contents clearly.";
      promptText = `${fileContext}\n\nTask: ${input || defaultPrompt}`;
      
      if (image && image.base64) {
        useParts = true;
        partsArray = [
          {
            inlineData: {
              mimeType: image.mimeType || "image/png",
              data: image.base64
            }
          },
          {
            text: promptText
          }
        ];
      }
    }

    const gemini = getAi();
    console.log(`AI Lab executing task "${taskType}" using model "${modelName}"...`);
    
    // Call Gemini with safe model-specific fallback just in case
    let response;
    try {
      response = await gemini.models.generateContent({
        model: modelName,
        contents: useParts ? { parts: partsArray } : promptText,
        config: {
          systemInstruction: systemInstruction,
          temperature: taskType === "simplify" || taskType === "gap-analysis" || taskType === "analyze-image" ? 0.4 : 0.2,
        }
      });
    } catch (apiError: any) {
      console.warn(`Primary model ${modelName} failed for AI Lab, trying fallback to gemini-3.5-flash...`);
      // Fallback
      response = await gemini.models.generateContent({
        model: "gemini-3.5-flash",
        contents: useParts ? { parts: partsArray } : promptText,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.3,
        }
      });
    }

    return res.json({ 
      text: response.text, 
      actualModel: response.model || modelName 
    });
  } catch (error: any) {
    console.error("AI Lab endpoint error:", error);
    return res.status(500).json({ error: error.message || "An error occurred during AI Lab execution." });
  }
});

// Setup Vite Dev Server / Static Asset Hosting
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
