import React from "react";
import "./Message.css";
import { Bot, UserRound } from "lucide-react";
import { motion } from "motion/react";

const Message = React.memo(({ type, msg }: { type: string; msg: string }) => {
  console.log(JSON.stringify(msg));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`message ${type === "user" ? "user_message" : ""}`}
    >
      <div className="icon">{type === "user" ? <UserRound /> : <Bot />}</div>

      {msg}
    </motion.div>
  );
});

export default Message;
