import { useEffect, useRef, useState } from "react";
import "./ChatWindow.css";
import Message from "./Message";
import { LoaderCircle, Send, User as User1 } from "lucide-react";
import { AnimatePresence, motion, useAnimation } from "motion/react";
import { useDispatch, useSelector } from "react-redux";
import { getMissingMsg, validateUser, validateUserInput } from "./utils";
import { updateUser } from "../../store/userSlice";
import {
  clearQuestions,
  setQuestions,
  updateQuestions,
} from "../../store/questionsSlice";
import { reset, setQuesNo, setStatus } from "../../store/interviewSlice";
import { useNavigate } from "react-router-dom";
import generateQuestions from "../../genai/generateQuestions";
import evaluate from "../../genai/evalQuesAns";
import { addSubmission } from "../../store/submissionsSlice";
import toast from "react-hot-toast";
import type { AppDispatch, AppState } from "../../store/config";
import type { User } from "../../models/User";
import type { Question } from "../../models/Questions";

type Message = {
  type: string;
  message: string;
};

const ChatWindow = () => {
  const [messages, setMessages] = useState<Message[] | []>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const timeInterval = 120000;

  const inputRef = useRef<HTMLInputElement | null>(null);
  const resolveRef = useRef<(value: string) => void | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const progressControl = useAnimation();

  const animateProgress = async () => {
    await progressControl.start({
      width: 0,
      transition: {
        duration: timeInterval / 1000,
        ease: "linear",
      },
    });
  };

  const { user, interview, questions } = useSelector(
    (state: AppState) => state.app
  );
  const dispatch = useDispatch<AppDispatch>();

  const submitInput = () => {
    if (inputRef.current == null) return;
    const inp = inputRef.current.value.trim();
    if (!inp) return;

    if (!interview.status)
      setMessages((prev) => [...prev, { type: "user", message: inp }]);

    if (resolveRef.current) resolveRef.current(inp);

    inputRef.current.value = "";
  };

  const takeUserInput = async (): Promise<string> => {
    return new Promise((resolve) => {
      resolveRef.current = (value) => {
        resolve(value);
        resolveRef.current = null;
      };
    });
  };

  const checkDetails = async () => {
    let student: User = { ...(user || {}) };

    if (!user) {
      navigate("/upload-resume");
    } else {
      const missing = validateUser(user);
      if (missing.length) {
        setMessages([]);
        let i = 0;
        while (i < missing.length) {
          const botMsg: Message = getMissingMsg(missing[i]);

          setMessages((prev) =>
            prev.length === 0 || prev[prev.length - 1].type !== "error"
              ? [...prev, botMsg]
              : prev
          );

          let userResponse: string = await takeUserInput();

          try {
            const res = validateUserInput(missing[i], userResponse);
            if (res) {
              student = {
                ...student,
                [missing[i]]:
                  missing[i] === "skills"
                    ? userResponse.split(",").filter((item) => item)
                    : missing[i] === "phone"
                    ? parseInt(userResponse)
                    : userResponse,
              };
              userResponse = "";
              i++;
            }
          } catch (error) {
            if (error instanceof Error) {
              const newErr: Message = {
                type: "error",
                message: error.message,
              };
              setMessages((prev) => [...prev, newErr]);
            }
          }
        }

        dispatch(updateUser(student));

        await new Promise((resolve) => setTimeout(resolve, 100)); // wait for re-render
      }

      // user is valid if flow reaches here

      await startInterview(student);
    }
  };

  const startInterview = async (student: User) => {
    console.log("interview started");
    let questionslist = [];
    console.log(`inside interview ` + student);

    setLoading(true);

    if (questions.questions.length == 0 && student.skills) {
      questionslist = await toast.promise(generateQuestions(student.skills), {
        loading: "Generating Questions, Please wait... ",
        success: <b>Let's start interview</b>,
        error: <b>Count not complete your request, try again</b>,
      });
    } else {
      questionslist = JSON.parse(JSON.stringify(questions));
    }

    dispatch(setQuestions(questionslist));
    dispatch(setStatus({ status: true }));

    setLoading(false);
    await new Promise((resolve) => setTimeout(resolve, 100)); // wait for re-render

    setMessages([]);

    for (let i = interview.questionNo || 0; i < questionslist.length; i++) {
      const botmsg: Message = {
        type: "bot",
        message: questionslist[i].question,
      };

      setMessages((prev) => [...prev, botmsg]);

      progressControl.set({ width: "100%" });
      animateProgress();

      let timeoutId;

      const user_input_promise: Promise<string> = takeUserInput();

      const timeout_promise: Promise<string> = new Promise((resolve) => {
        timeoutId = setTimeout(() => {
          const userinput = inputRef.current?.value.trim() || "";
          if (inputRef.current) {
            inputRef.current.value = "";
          }
          resolve(userinput);
        }, timeInterval);
      });

      const user_answer: string = await Promise.race([
        user_input_promise,
        timeout_promise,
      ]);

      clearTimeout(timeoutId);
      resolveRef.current = null;

      questionslist = questionslist.map((q: Question, ind: number) =>
        ind === i ? { ...q, answer: user_answer } : q
      );

      dispatch(updateQuestions({ index: i, ans: user_answer }));
      dispatch(setQuesNo({ num: i < questionslist.length - 1 ? i + 1 : 0 }));

      const usermsg = {
        type: "user",
        message: user_answer?.trim() ? user_answer.trim() : "No response",
      };

      setMessages((prev) => [...prev, usermsg]);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    progressControl.set({ width: 0 });
    dispatch(reset());
    dispatch(setStatus({ status: false }));
    dispatch(clearQuestions());

    const usermsg = {
      type: "bot",
      message: "Responses saved",
    };

    setMessages((prev) => [...prev, usermsg]);

    setLoading(true);

    // const llm_response = await evaluate(questionslist);

    const llm_response = await toast.promise(evaluate(questionslist), {
      loading: "Evaluating your answers, please wait...",
      success: <b>Evaluation successful</b>,
      error: <b>Count not complete your request, try again</b>,
    });

    const submission = {
      student,
      questions: llm_response.questions,
      summary: llm_response.summary,
      strongTopics: llm_response.strongTopics,
      weakTopics: llm_response.weakTopics,
    };

    dispatch(addSubmission(submission));

    setLoading(false);

    await new Promise((resolve) => setTimeout(resolve, 100));
    navigate("/result");

    console.log(questionslist);
  };

  useEffect(() => {
    if (interview.status) {
      setShowModal(true);
      setTimeout(() => {
        setShowModal(false);
      }, 2000);
    }
  }, [interview.status]);

  useEffect(() => {
    async function init() {
      await checkDetails();
    }

    init();
  }, []);

  useEffect(() => {
    if (!messagesEndRef.current) return;
    messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (loading) {
    return (
      <div className="loading">
        <motion.div
          animate={{ rotate: 360, scale: [1, 1.2, 1] }}
          transition={{
            repeat: Infinity,
            duration: 1,
            ease: "linear",
            repeatType: "loop",
          }}
          className="loader_container"
        >
          <LoaderCircle />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="chat_container">
      <AnimatePresence mode="wait">
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="overlay"
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{
                opacity: 0,
                scale: 1.5,
                x: "100%",
              }}
              className="modal"
            >
              welcome back
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="messages">
        <div className="header">
          <div className="header_user">
            <div>
              <User1 />
            </div>
            {"sai ram"}
          </div>
          {interview.status && <div>{interview.questionNo + 1} / 6</div>}
        </div>
        <div className="progress">
          {interview.status && (
            <motion.div
              animate={progressControl}
              className="progress_indicator"
            ></motion.div>
          )}
        </div>
        <div className="messages_container">
          {messages.map((m, i) => (
            <Message key={i} type={m.type} msg={m.message} />
          ))}

          <div ref={messagesEndRef}></div>
        </div>
      </div>
      {/* <div className="input_container">
        <input
          type="text"
          ref={inputRef}
          className="input_box"
          onKeyDown={(e) => (e.key == "Enter" ? submitInput() : null)}
        />
        <motion.div
          whileHover={{ scale: 1.1 }}
          className="send_icon"
          onClick={submitInput}
        >
          <Send />
        </motion.div>
      </div> */}

      <div style={{ display: "flex", gap: "1rem" }}>
        <input
          onKeyDown={(e) => (e.key == "Enter" ? submitInput() : null)}
          ref={inputRef}
          type="text"
          style={{
            padding: "15px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            fontSize: "1rem",
          }}
        />
        <motion.button
          onClick={submitInput}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "50px",
            height: "50px",
            borderRadius: "12px",
            border: "none",
            cursor: "pointer",
          }}
          whileHover={{
            boxShadow: " 0 0 10px .3px  var(--secondary-color)",
            color: " var(--secondary-color)",
          }}
        >
          <Send />
        </motion.button>
      </div>
    </div>
  );
};

export default ChatWindow;
