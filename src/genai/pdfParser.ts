// import { PDFParse } from "pdf-parse";
import model from "./genaiConfig";

import * as pdfjsLib from "pdfjs-dist";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.min.js";

// Set up worker source
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

import { z } from "zod";
// import { Buffer } from "buffer";

// pdf  parser
export const parsePDF = async (file: File) => {
  try {
    const arrayBuffer = await file.arrayBuffer();

    // ✅ Use pdfjsLib (not pdf-parse)
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    let text = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const pageText = content.items.map((item: any) => item.str).join(" ");
      text += pageText + "\n";
    }

    console.log(text);
    return text;
  } catch (error) {
    if (error instanceof Error) {
      console.error(
        `Error type - ${error?.name} \n Error - ${error?.message} \n\n pdfParser::parsePDF`
      );
    } else {
      console.error("Something unexpected happened in pdfParser::parsePDF");
    }
    throw Error("Cannot parse your resume!");
  }
};
// export const parsePDF = async (file: File) => {
//   try {
//     const arrayBuffer = await file.arrayBuffer();

//     const buffer = Buffer.from(arrayBuffer);

//     const parser = new PDFParse({ data: buffer });

//     const parseResponse = await parser.getText();
//     const text = parseResponse.text;
//     // const data = await pdfParse(buffer);
//     // return data.text;

//     console.log(text);

//     return text;
//   } catch (error) {
//     if (error instanceof Error) {
//       console.error(
//         `Error type - ${error?.name} \n Error - ${error?.message} \n\n pdfParser::parsePDF`
//       );
//     } else {
//       console.error("Something unexpected happened in pdfParser::parsePDF");
//     }
//     throw Error("Cannot parse your resume!");
//   }
// };

const personSchema = z.object({
  name: z.string(),
  phone: z.number(),
  email: z.string(),
  skills: z.array(z.string()),
});

export const extractDetails = async (text: string) => {
  try {
    const llmWithStructuredOutput = model.withStructuredOutput(personSchema);

    const prompt = `
        parse the text - "${text}" and extract the name, email, phone (if phone number starts with +91 or 91 skip that) and skills mentioned in the text.
    `;

    const llmResponse = await llmWithStructuredOutput.invoke(prompt);

    return llmResponse;
  } catch (error) {
    if (error instanceof Error) {
      console.error(
        `Error type - ${error?.name} \n Error - ${error?.message} \n\n pdfParser::extractDetails`
      );
    } else {
      console.error("Something unexpected happened in pdfParser::parsePDF");
    }
    throw Error("Cannot extract resume details");
  }
};
