// src/components/answers/AnswerList/AnswerList.jsx
import React, { useEffect, useState } from "react";
import { CircleUser } from "lucide-react";
import classes from "./AnswerList.module.css";
import Loader from "../../../components/Loader/Loader";
import { db } from "../../../utilis/firebase";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import { getTimeAgo } from "../../../utilis/formatTime";

const AnswerList = ({ questionId }) => {
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!questionId) return;

    setLoading(true);
    setError("");

    const q = query(
      collection(db, "answers"),
      where("questionId", "==", questionId),
      orderBy("createdAt", "asc"),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetchedAnswers = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setAnswers(fetchedAnswers);
        setLoading(false);
      },
      (err) => {
        console.error("Error fetching answers:", err);
        setError("Failed to load answers.");
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [questionId]);

  if (loading) return <Loader />;
  if (error) return <p className={classes.error}>{error}</p>;
  if (answers.length === 0)
    return (
      <p className={classes.no_data}>No answers yet. Be the first to answer!</p>
    );

  return (
    <div className={classes.answerList}>
      {answers.map((ans) => {
        const createdAt = ans.createdAt?.toDate
          ? ans.createdAt.toDate()
          : ans.createdAt?.toMillis
            ? new Date(ans.createdAt.toMillis())
            : null;

        return (
          <div key={ans.id} className={classes.answerCard}>
            <div className={classes.user_info}>
              <div className={classes.avatar}>
                <CircleUser size={40} strokeWidth={1.5} color="#787878" />
              </div>
              <div className={classes.user_meta}>
                <span className={classes.user}>
                  {ans.authorEmail || "Anonymous"}
                </span>
                {createdAt && (
                  <span className={classes.date}>{getTimeAgo(createdAt)}</span>
                )}
              </div>
            </div>
            <p className={classes.answerText}>{ans.answer}</p>
          </div>
        );
      })}
    </div>
  );
};

export default AnswerList;
