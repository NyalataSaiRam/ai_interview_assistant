import type { User } from "../../models/User";

export const interviewQuestions = [
  {
    question:
      "What is the difference between var, let, and const in JavaScript?",
    answer: "",
  },
  { question: "Explain the concept of closures in JavaScript.", answer: "" },
  { question: "What are React hooks and why are they used?", answer: "" },
  { question: "What is the purpose of MongoDB in the MERN stack?", answer: "" },
  { question: "Explain how promises work in JavaScript.", answer: "" },
  { question: "What is the difference between REST and GraphQL?", answer: "" },
];

export const validateUser = (user: User) => {
  const missing = [];
  if (user.name === "" || user.name?.length < 3) {
    missing.push("name");
  }

  if (user.phone.toString().length < 10 || user.phone.toString().length > 10) {
    missing.push("phone");
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (user.email === "" || !emailRegex.test(user.email)) {
    missing.push("email");
  }

  if (user.skills.length === 0) {
    missing.push("skills");
  }

  return missing;
};

export const validateUserInput = (type: string, inp: string) => {
  if (type === "name") {
    const inputData = inp.trim();
    if (inputData.length == 0 || inputData.length < 3) {
      throw Error("Username must contain atleast 3 characters");
    }
  }

  if (type == "phone") {
    const inputData = inp.trim();
    if (inputData.length !== 10) {
      throw Error("Please enter valid phone number");
    }
  }

  if (type == "email") {
    const inputData = inp.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(inputData)) {
      throw Error("Please enter valid email id");
    }
  }

  if (type == "skills") {
    const inputData = inp.trim();
    const inputSkills = inputData.split(",").filter((item) => item);
    if (inputSkills.length === 0) {
      throw Error("Please enter atleast one skill");
    }
  }

  return true;
};

export const getMissingMsg = (missing: string) => {
  let botMsg = { type: "", message: "" };
  if (missing == "name") {
    botMsg = {
      type: "bot",
      message: "May I know your name?",
    };
  }
  if (missing == "phone") {
    botMsg = {
      type: "bot",
      message: "May I know your contact number?",
    };
  }
  if (missing == "email") {
    botMsg = {
      type: "bot",
      message: "May I know your email?",
    };
  }
  if (missing == "skills") {
    botMsg = {
      type: "bot",
      message: "What are your skills?",
    };
  }
  return botMsg;
};
