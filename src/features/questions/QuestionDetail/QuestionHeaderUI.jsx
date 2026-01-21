// src/components/questions/QuestionDetail/QuestionHeaderUI.jsx
import React from "react";
import { ArrowLeftCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import classes from "./QuestionDetail.module.css";
import { getFullDate } from "../../../utilis/formatTime";

const QuestionHeaderUI = ({ questionData }) => {
  const navigate = useNavigate();

  if (!questionData) return null;

  // Handle Firestore Timestamp safely
  const createdAt = questionData.createdAt?.toMillis
    ? new Date(questionData.createdAt.toMillis())
    : questionData.createdAt
      ? new Date(questionData.createdAt)
      : null;

  return (
    <div className={classes.header_container}>
      {/* Back Button */}
      <button onClick={() => navigate("/")} className={classes.back_button}>
        <ArrowLeftCircle size={20} />
        <span>All Questions</span>
      </button>

      {/* Question Title */}
      <h2 className={classes.title}>
        {questionData.title || "Untitled Question"}
      </h2>

      {/* Question Description */}
      <p className={classes.description}>
        {questionData.description || "No description provided."}
      </p>

      {/* Category (optional) */}
      {questionData.category && (
        <span className={classes.category}>
          Category: {questionData.category}
        </span>
      )}

      {/* Date */}
      {createdAt && (
        <span className={classes.question_date}>
          Asked on: {getFullDate(createdAt)}
        </span>
      )}

      <div className={classes.divider} />
    </div>
  );
};

export default QuestionHeaderUI;
