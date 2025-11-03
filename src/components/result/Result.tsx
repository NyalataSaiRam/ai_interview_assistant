import { ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useState } from "react";
import "./Result.css";
import { motion } from "motion/react";

import { useSelector } from "react-redux";
import type { Question } from "../../models/Questions";
import type { AppState } from "../../store/config";

const Result = () => {
  const [verdict, setVerdict] = useState("");

  const {
    app: { submissions },
  } = useSelector((state: AppState) => state);

  const { student, questions, summary, strongTopics, weakTopics } =
    submissions[submissions.length - 1];

  const finalVerdict = () => {
    const verdict = questions.reduce((acc: number, obj: Question) => {
      if (obj.wrong == false) {
        return acc + 1;
      }
      return acc + 0;
    }, 0);

    return verdict;
  };

  useEffect(() => {
    if (questions.length > 0) {
      const v = finalVerdict();
      let ver = "";
      if (v >= 3) {
        ver = "You aced this test. 🥳";
      } else {
        ver = "You have completed the test.";
      }
      setVerdict(ver);
    }
  }, [questions]);

  return (
    <div className="main_container">
      <p className="congratulations">Congratulations</p>
      <p className="verdict">{verdict}</p>
      <div className="details_container">
        <div className="input_container">
          <label htmlFor="">full name</label>
          <input type="text" value={student.name} />
        </div>
        <div className="input_container">
          <label htmlFor="">Phone</label>
          <input type="text" value={student.phone} />
        </div>
        <div className="input_container">
          <label htmlFor="">Email</label>
          <input type="text" value={student.email} />
        </div>
      </div>

      <div className="questions_container">
        <p>Questions</p>
        <Accordion items={questions} />
      </div>

      <div className="summary">
        <p className="summary_title">summary</p>
        <p className="summary_para">{summary}</p>
        <p className="st">
          Strong topics: <span>{strongTopics.join(", ") || "Nill"}</span>
        </p>
        <p className="wt">
          {" "}
          Weak topics: <span>{weakTopics.join(", ") || "Nill"}</span>{" "}
        </p>
      </div>
    </div>
  );
};

export default Result;

type Items = Question[];

const Accordion = ({ items }: { items: Items }) => {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <>
      {items.map((question, i) => (
        <div className="question_container">
          <div
            className="question"
            onClick={() => (i == index ? setIndex(null) : setIndex(i))}
          >
            <div style={{ padding: "10px" }}>
              {question.wrong == true ? "❌" : "✅"}
            </div>
            <p style={{ width: "100%" }}>{question.question}</p>
            <div style={{ padding: "10px" }}>
              {i != index ? <ChevronDown /> : <ChevronUp />}
            </div>
          </div>
          <motion.div
            key={i}
            initial={{ height: 0, opacity: 0 }}
            animate={
              i == index
                ? { height: "auto", opacity: 1 }
                : { height: 0, opacity: 0 }
            }
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="dropdown"
          >
            <p className="answer">Your answer</p>
            <p className="answer_ans">{question.answer || "Not answered"}</p>
            <p className="answer">Correct answer</p>
            <p className="answer_ans">
              {question.correctAnswer || "Not answered"}
            </p>
          </motion.div>
        </div>
      ))}
    </>
  );
};
