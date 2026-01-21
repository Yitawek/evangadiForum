// src/components/answers/AnswerForm/AnswerForm.jsx
import React, { useState, useEffect } from "react";
import classes from "./AnswerForm.module.css";
import { auth } from "../../../utilis/firebase";
import { postAnswer } from "../../../services/firebaseService";

const AnswerForm = ({ questionId, onPosted }) => {
  const [answer, setAnswer] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Clear messages after 5 seconds
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError("");
        setSuccess("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!answer.trim()) {
      setError("Answer cannot be empty.");
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      setError("You must be logged in to post an answer.");
      return;
    }

    setPosting(true);
    setError("");
    setSuccess("");

    try {
      await postAnswer(questionId, answer.trim());
      setAnswer("");
      setSuccess("Your answer has been posted successfully!");

      // Optional callback to refresh parent component
      if (onPosted) onPosted();
    } catch (err) {
      console.error("Error posting answer:", err);
      setError(err.message || "Failed to post your answer.");
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className={classes.answer_form_container}>
      {error && <p className={classes.error}>{error}</p>}
      {success && <p className={classes.success}>{success}</p>}

      <form onSubmit={handleSubmit} className={classes.form}>
        <label className={classes.label}>
          Your Answer <span className={classes.required}>*</span>
        </label>

        <textarea
          className={classes.textarea}
          placeholder="Write your answer here..."
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          disabled={posting}
          rows={5}
        />

        <button
          type="submit"
          className={`orange_btn ${classes.submitButton}`}
          disabled={posting}
        >
          {posting ? "Posting..." : "Post Your Answer"}
        </button>
      </form>
    </div>
  );
};

export default AnswerForm;
