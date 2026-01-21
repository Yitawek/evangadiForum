// src/components/questions/QuestionList/QuestionList.jsx
import React, { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CircleUser, ChevronRight, Edit2, Trash2 } from "lucide-react";
import {
  getAllQuestions,
  deleteQuestion,
} from "../../../services/firebaseService";
import { useAuth } from "../../../context/AuthContext";
import classes from "./QuestionList.module.css";

const QuestionList = ({ searchTerm = "", onEdit, onDelete }) => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();
  const currentUserId = user?.uid || null;

  // Fetch all questions
  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      try {
        const data = await getAllQuestions();
        setQuestions(data);
      } catch (error) {
        console.error("Failed to fetch questions:", error);
        setQuestions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, []);

  // Filter questions by search term
  const filteredQuestions = useMemo(
    () =>
      questions.filter((q) =>
        q.title?.toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    [questions, searchTerm],
  );

  // Pagination setup
  const PAGE_SIZE = 5;
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.max(
    1,
    Math.ceil(filteredQuestions.length / PAGE_SIZE),
  );

  useEffect(() => {
    setCurrentPage(1); // reset page when search or questions change
  }, [searchTerm, questions.length]);

  const pagedQuestions = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredQuestions.slice(start, start + PAGE_SIZE);
  }, [filteredQuestions, currentPage]);

  // Handlers
  const handleEdit = (question) => {
    if (onEdit) return onEdit(question);
    navigate("/ask", { state: { edit: true, question } });
  };

  const handleDelete = async (question) => {
    try {
      if (!window.confirm("Delete this question? This cannot be undone."))
        return;

      await deleteQuestion(question.id);
      setQuestions((prev) => prev.filter((q) => q.id !== question.id));
      if (onDelete) onDelete(question);
    } catch (error) {
      console.error("Failed to delete question:", error);
      alert(error.message || "Failed to delete question.");
    }
  };

  const changePage = (page) =>
    setCurrentPage(Math.min(Math.max(1, page), totalPages));

  // Render states
  if (loading)
    return <div className={classes.loading}>Loading Questions...</div>;
  if (!questions.length)
    return (
      <p className={classes.no_data}>
        No questions found. Be the first to ask!
      </p>
    );
  if (!filteredQuestions.length)
    return <p className={classes.no_data}>No questions match your search.</p>;

  return (
    <div className={classes.question_list}>
      {pagedQuestions.map((q) => {
        const isOwner = q.authorId === currentUserId;
        const createdAt = q.createdAt?.toMillis
          ? new Date(q.createdAt.toMillis()).toLocaleDateString()
          : "";

        return (
          <div key={q.id} className={classes.question_item_wrapper}>
            <Link to={`/question/${q.id}`} className={classes.question_item}>
              {/* User Info */}
              <div className={classes.user_info}>
                <CircleUser size={40} strokeWidth={1.5} color="#d6671d" />
                <p className={classes.user_name}>
                  {q.authorEmail || "Anonymous"}
                </p>
              </div>

              {/* Question Content */}
              <div className={classes.question_content}>
                <p className={classes.question_title}>{q.title}</p>
                <p className={classes.question_meta}>
                  Asked by {q.authorEmail || "Anonymous"} • {createdAt}
                </p>
              </div>

              {/* Arrow */}
              <div className={classes.arrow_circle}>
                <ChevronRight size={20} strokeWidth={2} color="#fff" />
              </div>
            </Link>

            {/* Action Buttons */}
            {isOwner && (
              <div className={classes.action_group}>
                <button
                  className={classes.icon_btn}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleEdit(q);
                  }}
                  title="Edit question"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  className={classes.icon_btn_danger}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleDelete(q);
                  }}
                  title="Delete question"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )}
          </div>
        );
      })}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className={classes.pagination}>
          <button
            className={classes.page_btn}
            onClick={() => changePage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              className={`${classes.page_btn} ${p === currentPage ? classes.active : ""}`}
              onClick={() => changePage(p)}
            >
              {p}
            </button>
          ))}
          <button
            className={classes.page_btn}
            onClick={() => changePage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default QuestionList;
