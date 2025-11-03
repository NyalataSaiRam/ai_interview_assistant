import { useEffect, useState } from "react";
import "./App.css";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { mainbtn, mainHeading, mainpara, mainVariant } from "./AppVariants";
function App() {
  const [index, setIndex] = useState(0);
  const sentences = [
    "Upload Resume",
    "Get Interviewed",
    "Get Instant Feedback",
  ];

  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => {
      if (index == sentences.length - 1) {
        setIndex(0);
      } else {
        setIndex((prev) => prev + 1);
      }
    }, 2000);

    return () => {
      clearInterval(interval);
    };
  }, [index]);

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <motion.div
        variants={mainVariant}
        initial="hide"
        animate="show"
        className="main"
      >
        <motion.h1 variants={mainHeading}>AI Interview Assistant</motion.h1>
        <motion.p key={index} variants={mainpara}>
          {sentences[index]}
        </motion.p>
        <motion.button
          onClick={() => navigate("/upload-resume")}
          variants={mainbtn}
        >
          Get Started
        </motion.button>
      </motion.div>
    </div>
  );
}

export default App;
