// src/components/questions/QuestionDetail/QuestionDetail.jsx
import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { auth } from "../../../utilis/firebase";
import Loader from "../../../components/Loader/Loader";
import classes from "./QuestionDetail.module.css";
import QuestionHeaderUI from "./QuestionHeaderUI";
import AnswerList from "../../answers/AnswerList/AnswerList.jsx";
import { postAnswer, getQuestionById } from "../../../services/firebaseService";

const QuestionDetail = () => {
  const { questionId } = useParams();

  const [question, setQuestion] = useState(null);
  const [newAnswer, setNewAnswer] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");

  // Fetch question by ID
  const fetchQuestion = useCallback(async () => {
    if (!questionId) return;

    setLoading(true);
    setError("");

    let isMounted = true;

    try {
      const data = await getQuestionById(questionId);
      if (isMounted) setQuestion(data || null);
    } catch (err) {
      console.error("Error fetching question:", err);
      if (isMounted) setError("Failed to load question.");
      if (isMounted) setQuestion(null);
    } finally {
      if (isMounted) setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [questionId]);

  useEffect(() => {
    fetchQuestion();
  }, [fetchQuestion]);

  // Handle posting a new answer
  const handlePostAnswer = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) return alert("You must be logged in to post an answer.");
    if (!newAnswer.trim()) return alert("Please type an answer.");

    setPosting(true);

    try {
      await postAnswer(questionId, newAnswer);
      setNewAnswer("");
    } catch (err) {
      console.error("Error posting answer:", err);
      alert(err.message || "Failed to post answer.");
    } finally {
      setPosting(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className={classes.detail_container}>
        <Loader />
      </div>
    );
  }

  // Error state
  if (error) {
    return <p className={classes.no_data}>{error}</p>;
  }

  // Question not found
  if (!question) {
    return <p className={classes.no_data}>Question not found.</p>;
  }

  return (
    <div className={classes.detail_container}>
      <div className={classes.inner_container}>
        {/* Question Header */}
        <section className={classes.question_section}>
          <QuestionHeaderUI questionData={question} />
        </section>

        {/* Answers Section */}
        <section className={classes.answers_section}>
          <h2>Community Answers</h2>
          <AnswerList questionId={questionId} />
        </section>

        {/* Post New Answer Section */}
        <section className={classes.post_answer_section}>
          <h3>Post Your Answer</h3>
          <form onSubmit={handlePostAnswer} className={classes.answer_form}>
            <textarea
              rows={6}
              placeholder="Your answer..."
              value={newAnswer}
              onChange={(e) => setNewAnswer(e.target.value)}
              required
            />
            <button
              type="submit"
              disabled={posting}
              className={`blue_btn ${classes.submit_btn}`}
            >
              {posting ? "Posting..." : "Post Answer"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default QuestionDetail;
